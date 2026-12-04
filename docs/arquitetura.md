# Arquitetura

```
┌──────────────┐    HTTP/JSON     ┌──────────────────┐     SQL      ┌──────────────┐
│  web (Next)  │ ───────────────▶ │  api (NestJS)    │ ───────────▶ │  PostgreSQL  │
│  :3000       │  Bearer JWT      │  :3333 /api/v1   │   Prisma     │  :5432       │
└──────────────┘                  └────────┬─────────┘              └──────────────┘
                                           │ S3
                                           ▼
                                   ┌──────────────────┐
                                   │  MinIO  :9000    │
                                   │  fotos dos pets  │
                                   └──────────────────┘
```

Quatro peças, cada uma com uma responsabilidade: o **web** mostra e coleta, a **API** decide, o **banco** guarda
e se recusa a guardar o que é impossível, e o **MinIO** guarda as fotos dos pets. O web nunca fala com o banco;
as fotos são gravadas só pela API, e o navegador apenas lê pela URL pública do bucket.

A melhor forma de explicar como elas se encaixam é seguir uma reserva do começo ao fim.

## O caminho de uma reserva

A recepção quer hospedar o Rex e o Bolinha, do Carlos, de 10 a 15 de dezembro.

### 1. Na tela

Em **Nova reserva**, a recepção busca o tutor num select com busca (se ele ainda não existe, o **+** ao lado do
rótulo abre o cadastro e já deixa o tutor escolhido), marca os dois pets e o período. Antes de confirmar,
a tela consulta `GET /availability?checkIn=2026-12-10&checkOut=2026-12-15` e mostra canis livres, 5 diárias e
R$ 350,00.

O formulário já recusa entrada no passado antes de enviar, mas o "hoje" dessa conta não é do navegador: vem de
`GET /calendar/today`, o dia no fuso do hotel (`HOTEL_TIMEZONE`). É a única fonte de "hoje" do sistema; enquanto
ela não carrega, o formulário deixa a checagem para a API.

As datas saem da tela como texto `AAAA-MM-DD`. O front não converte para `Date`: em JavaScript,
`new Date('2026-12-10')` é meia-noite UTC, que em Manaus ainda é dia 9.

Ao confirmar, o front chama `POST /api/reservations` no **próprio Next**. O route handler `app/api/[...path]` lê o
access token do cookie `httpOnly` (o navegador nunca vê os tokens) e repassa a chamada para a API com o
`Authorization: Bearer`. Se o token tiver expirado, ele renova a sessão com o refresh token e repete a chamada
sem a recepção perceber.

### 2. Na porta da API

Toda requisição passa por três peças globais, registradas uma vez no `app.module.ts`:

1. **`JwtAuthGuard`** confere o token. Toda rota é privada por padrão; as públicas (cadastro, login, refresh,
   health) são marcadas com `@Public()`. Uma rota nova esquecida fica fechada, não aberta.
2. **`AppValidationPipe`** valida o corpo contra o DTO: formato das datas, `petIds` como lista de UUIDs,
   nenhum campo a mais (um `"totalAmount": 1` enviado de propósito é recusado, não ignorado).
   Erro aqui é `400` com a lista de campos.
3. **`HttpExceptionFilter`** fica no fim do caminho e transforma qualquer erro na mesma resposta (passo 6).

### 3. No controller

`ReservationsController` não tem regra nenhuma: recebe o DTO validado e chama o caso de uso. É assim em
todos os módulos — controller traduz HTTP, service decide.

Consultas simples (listar, detalhar) ficam no `ReservationsService`. Criar e cancelar têm regra demais para
dividir espaço com elas, então ficam em `use-cases/`.

### 4. No caso de uso

`CreateReservationUseCase` abre uma transação e, antes de olhar a agenda, pega uma trava:

```sql
SET LOCAL lock_timeout = '5s';
SELECT pg_advisory_xact_lock(<chave da agenda>);
```

Por quê: entre "ver que o canil 3 está livre" e "gravar a reserva no canil 3", outra recepção poderia
fazer o mesmo. Com a trava, decisões sobre a agenda acontecem uma de cada vez; a segunda espera a primeira
terminar e já enxerga o canil ocupado. A trava some sozinha no fim da transação, com sucesso ou erro.

Para um hotel de 15 canis, uma fila única é rápida (milissegundos por reserva) e fácil de raciocinar.
Travas mais finas (por canil, por data) ou retries otimistas resolveriam um volume que este hotel não tem.
Se a espera passar de 5 s, a resposta é `409 SCHEDULE_BUSY` ("tente de novo"), nunca um 500.

Com a trava em mãos, as verificações vão da mais barata para a mais cara:

1. tutor e pets existem → senão `404`;
2. período válido: saída depois da entrada, entrada não está no passado no fuso do hotel (Manaus), até 90
   diárias e até 1 ano à frente → senão `422`;
3. pets do tutor, 1 ou 2, dois só se forem de uma espécie que divide canil (hoje, só Cachorro) → senão `422`;
4. nenhum pet já hospedado no período → senão `409 PET_ALREADY_BOOKED`;
5. canil ativo livre de menor número → senão `409 HOTEL_FULL`.

As regras puras (período, grupo de pets, cálculo do total) são funções sem banco, testadas isoladamente.
O total é calculado em centavos inteiros: `5 × 7000 = 35000`.

### 5. No banco

O `INSERT` em `reservations` e `reservation_pets` ainda passa por constraints que não dependem da aplicação:

- `EXCLUDE USING gist (kennel_id WITH =, daterange(check_in, check_out, '[)') WITH &&)` — nenhum canil com
  duas reservas confirmadas que se cruzam;
- o mesmo `EXCLUDE` para cada pet;
- FKs compostas garantindo que os pets são do tutor e que o período dos pets é o da reserva;
- `CHECK`s de coerência (`nights = check_out - check_in`, `total_amount = nights × daily_rate`);
- um trigger em `reservation_pets` que recusa dois pets no canil se algum deles for de uma espécie que não divide
  (ver "Espécies e a regra do canil").

Se tudo na aplicação funcionou, elas nunca disparam. Existem para o dia em que algo escapar: um bug, um
script, alguém no `psql`. Detalhes em [`analise-e-modelagem.md`](analise-e-modelagem.md).

### 6. A volta

**Deu certo:** `201` com a reserva completa — canil escolhido, diárias, diária copiada e total como string
decimal (`"350.00"`), para não virar float no caminho.

**Deu errado:** qualquer erro, de qualquer camada, chega ao `HttpExceptionFilter` e sai no mesmo formato:

```json
{
  "statusCode": 409,
  "code": "HOTEL_FULL",
  "message": "Não há canil livre entre 10/12/2026 e 15/12/2026.",
  "details": { "checkIn": "2026-12-10", "checkOut": "2026-12-15" },
  "path": "/api/v1/reservations",
  "timestamp": "2026-12-03T14:00:00.000Z"
}
```

O front decide o que mostrar pelo `code` (estável), não pela `message` (texto para pessoas).
Isso vale também para erros que nascem no banco: o filtro traduz UNIQUE (`P2002`) e FK (`P2003`) do Prisma, e
violação de `EXCLUDE` (`23P01`), de `CHECK` (`23514`) e timeout de trava (`55P03`) do PostgreSQL, para `409`/`422`.
Um `500` só sai de falha inesperada, com os detalhes no log e não na resposta.

As exceções que os services lançam são poucas e com significado fixo:

| Exceção | Status | Quando |
|---|---|---|
| `ResourceNotFoundException` | 404 | ID que não existe |
| `StateConflictException` | 409 | O pedido é válido, mas o estado atual impede (lotado, pet ocupado, já cancelada) |
| `BusinessRuleException` | 422 | O pedido fere uma regra (gato dividindo canil, entrada no passado) |
| `ValidationException` | 400 | O corpo não tem o formato esperado (lançada pelo pipe) |

## Espécies e a regra do canil

A espécie é uma tabela (`species`), não um texto livre nem um enum: a recepção cadastra espécies novas (coelho,
calopsita) pelo próprio formulário do pet, sem repetir nome. Cachorro, Gato e Outro vêm da migration. A coluna
`can_share_kennel` diz quem pode dividir canil, e só Cachorro pode. Espécie nova nasce sem dividir.

A regra aparece em três lugares, do mais próximo da pessoa ao mais firme:

1. **Tela e API:** o formulário de reserva e o `CreateReservationUseCase` leem `species.canShareKennel`
   (`422 ONLY_DOGS_SHARE_KENNEL`).
2. **Troca de espécie:** `PATCH /pets/:id` recusa mudar para uma espécie que não divide enquanto o pet divide canil
   numa reserva confirmada que ainda não terminou (`422 PET_SHARES_KENNEL`). Reserva encerrada ou cancelada não
   bloqueia, para dar para corrigir uma espécie cadastrada errada.
3. **Banco:** um trigger em `reservation_pets` (na entrada do pet na reserva) e outro em `pets` (na troca de espécie)
   repetem as duas verificações, valendo mesmo para quem escreve direto no banco.

## Fotos dos pets

`PUT /pets/:id/photo` recebe um `multipart`. O `FileInterceptor` limita o tamanho, o `sharp` lê o formato do próprio
arquivo (o nome e o tipo informado pelo navegador não contam), recorta para 800×800 e converte para WebP. O
`StorageService` grava no MinIO com uma chave nova a cada envio e apaga a anterior. A resposta traz `photoUrl`
(o bucket é de leitura pública) e nunca a chave. Sem foto, a tela mostra o ícone da espécie.

## Onde cada coisa mora

```
api/src/
├── main.ts                  prefixo /api/v1, CORS, Swagger
├── app.module.ts            módulos + guard, pipe e filtro globais
├── config/                  config tipada, validação das envs (Joi), Swagger
├── prisma/                  PrismaModule global; a URL do banco vem do ConfigService
├── storage/                 StorageModule global: fotos no MinIO (S3)
├── common/                  o que todos os módulos usam
│   ├── exceptions/  filters/  pipes/  decorators/  dto/
│   └── test/                helpers dos e2e (app, token, limpeza do banco) e o banco de testes
├── utils/
│   ├── constants/           códigos de erro, limites de negócio
│   ├── functions/           funções puras: datas de calendário, centavos, e-mail
│   └── helpers/             tradução de erros do Prisma/PostgreSQL
└── modules/v1/
    ├── auth/  health/  calendar/  dashboard/
    ├── owners/  pets/  species/  health-records/
    ├── kennels/  daily-rates/
    └── reservations/
        ├── reservations.controller.ts    inclui /availability
        ├── reservations.service.ts       consultas
        ├── reservation.rules.ts          regras puras (período, grupo de pets, total)
        ├── use-cases/                    criar e cancelar
        ├── dtos/
        └── test/
            ├── unit/
            └── e2e/

api/prisma/
├── schema.prisma
├── migrations/              SQL gerado pelo Prisma e, onde ele não alcança, escrito à mão
├── seed.ts  seed-data.ts    dados de exemplo (opcional)
```

- **Sem repository.** O Prisma já é a camada de acesso a dados; envolvê-lo em outra classe só repetiria
  as mesmas assinaturas.
- **Sem `index.ts`.** Cada import aponta para o arquivo de verdade, com o alias `@/` a partir de `src/`.
- **Versão na pasta.** Uma API v2 seria `modules/v2/`, convivendo com a v1.
- **Testes ao lado do código.** Cada módulo tem `test/unit` (regras e services com dependências simuladas) e
  `test/e2e` (a aplicação inteira contra um PostgreSQL real). Os e2e rodam em série, cada suíte limpa o que usa e
  todos usam um banco só deles (`petzin_test`, ou `DATABASE_URL_TEST`), criado e migrado por um setup global: o
  banco de desenvolvimento nunca é tocado. Os testes que importam mais: dezenas de reservas disparadas em
  paralelo para os mesmos dias nunca ocupam mais de 15 canis, e o mesmo pet pedido em paralelo vira uma única
  reserva.

## Login

- Cadastro e login devolvem dois tokens: **access** (curto, vai em toda chamada) e **refresh** (longo, só serve
  para pedir um novo par). São assinados com segredos diferentes, então um não se passa pelo outro.
- Senhas com bcrypt atrás da interface `HashingService`; trocar o algoritmo não mexe no `AuthService`.
- Sem papéis: quem se cadastra é administrador do hotel.
- Logout é do lado do cliente, que descarta os tokens. A API não guarda sessão.

## O front

```
web/src/
├── app/
│   ├── (auth)/              login e cadastro
│   ├── (app)/               área logada (sidebar no desktop, dock no celular)
│   │   ├── (dashboard)/     o painel
│   │   ├── components/      o que mais de uma rota usa: modal de tutor, select de tutor e de espécie…
│   │   ├── utils/           constantes e schemas compartilhados (campos de pet)
│   │   └── <módulo>/        a tela fica junto da rota
│   │       ├── page.tsx     listagem
│   │       ├── [id]/page.tsx  detalhe
│   │       ├── components/  componentes só dessa tela (modal de criar/editar, detalhes…)
│   │       ├── utils/
│   │       │   ├── constants.ts  textos, colunas, filtros, valores vazios do formulário
│   │       │   ├── functions.ts  queries da tela e conversões (entidade → linha, formulário → payload)
│   │       │   ├── schemas.ts    schemas Zod do formulário
│   │       │   └── types.ts
│   │       └── test/unit/
│   └── api/                 route handlers: sessão em cookie e repasse para a API
├── services/<módulo>.ts     rotas da API do módulo (classe que estende ApiService, ou objeto)
├── schemas/
│   ├── base.ts              ApiResponse, PaginatedResponse, ApiError
│   └── <entidade>.ts        tipos das entidades que a API devolve
├── hooks/use-<módulo>.ts    query key do módulo e mutations que a invalidam
├── lib/
│   ├── apiClient.ts         get/post/put/patch/delete, sempre `{ data }`; erros viram ApiError
│   └── apiService.ts        CRUD base (list paginado, get, create, update, delete)
├── server/                  só roda no servidor do Next (env, cookies de sessão, repasse para a API)
├── components/
│   ├── ui/                  shadcn
│   ├── form/                campos prontos (texto, select, telefone, dinheiro…); `required` põe o asterisco vermelho
│   ├── input-search-complete/  select com busca e um + para cadastrar o que falta
│   ├── stepper/             etapas de um modal; `CreateEditModal` aceita `steps`
│   ├── table/               ServerTable: colunas com ordenação e filtro, cards no celular, paginação
│   ├── summary-cards.tsx  kpi-filter-card.tsx   KPIs, que também podem ser filtros
│   ├── whatsapp/            telefone que abre a conversa no WhatsApp
│   └── layout/  skeleton/  details/  filters/
├── constants/  utils/  config/
└── proxy.ts
```

Cada módulo de tela segue o mesmo caminho até a API: a tela chama uma query em `utils/functions.ts` ou uma
mutation em `hooks/use-<módulo>.ts`; elas usam o service do módulo (`services/<módulo>.ts`), que estende o
`ApiService` e chama o `apiClient`. O `apiClient` fala só com o `/api` do próprio Next, que acrescenta o token
guardado em cookie e repassa para a API. Nenhuma tela chama `fetch` direto.

Formulários validam com Zod antes do envio e, se a API recusar, o erro de cada campo volta para o campo certo; erro
sem campo vira o alerta do modal. Cadastro concluído mostra um toast de sucesso no canto inferior direito, disparado
no `onSuccess` da mutation. Página, filtros e ordenação das listagens ficam na URL (nuqs), então uma lista filtrada
sobrevive a um recarregamento.

**KPIs que filtram.** Um KPI com `href` abre a listagem já filtrada (por exemplo, "Sem pets" → `?hasPets=false`). O
clique acrescenta `kpi=<nome>` à URL e só então o card acende; o mesmo filtro montado pelas colunas ou vindo do painel
não acende nenhum KPI. Clicar de novo no KPI aceso limpa os filtros.

**Cadastro em cadeia.** O modal de tutor novo tem duas etapas: tutor e depois uma tabela de pets (até 10), enviados
em um único `POST /owners` (o tutor e os pets nascem juntos ou nada é gravado). Formulários podem abrir o cadastro de
outro dado pelo **+** do `InputSearchComplete`, e o dado criado já volta preenchido no campo.

**Tema.** Claro e escuro com `next-themes` (classe `.dark`, padrão do sistema); o verde é a cor de ação, o âmbar a
de apoio.

## Subindo

| Arquivo | Sobe |
|---|---|
| `api/docker-compose.yml` | PostgreSQL + MinIO + API |
| `web/docker-compose.yml` | Front (sozinho, apontando para uma API já no ar) |
| `web/docker-compose.full.yml` | Ajuste do front para o compose da raiz (fala com a API pelo nome do serviço e espera ela ficar saudável) |
| `docker-compose.yml` (raiz) | Tudo, por `include` dos três |

As imagens são multi-stage, rodam sem root e têm healthcheck. Ao subir, a API aplica as migrations pendentes;
os 15 canis, a diária inicial e as espécies básicas vêm delas, então existem em qualquer banco que esteja em dia.
O front só sobe depois que a API responde saudável. Banco e MinIO publicam porta só em `127.0.0.1`.

Para ver o sistema com dados, `npm run prisma:seed` (em `api/`) cria tutores, pets, reservas, histórico médico e
diárias de exemplo, e o usuário de login vem das variáveis `SEED_USER_*` do `.env`; `-- --reset` apaga e recria.
