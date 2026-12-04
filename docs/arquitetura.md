# Arquitetura

```
┌──────────────┐    HTTP/JSON     ┌──────────────────┐     SQL      ┌──────────────┐
│  web (Next)  │ ───────────────▶ │  api (NestJS)    │ ───────────▶ │  PostgreSQL  │
│  :3000       │  Bearer JWT      │  :3333 /api/v1   │   Prisma     │  :5432       │
└──────────────┘                  └──────────────────┘              └──────────────┘
```

Três peças, cada uma com uma responsabilidade: o **web** mostra e coleta, a **API** decide, o **banco** guarda
e se recusa a guardar o que é impossível. O web nunca fala com o banco.

A melhor forma de explicar como elas se encaixam é seguir uma reserva do começo ao fim.

## O caminho de uma reserva

A recepção quer hospedar o Rex e o Bolinha, do Carlos, de 10 a 15 de dezembro.

### 1. Na tela

Em **Nova reserva**, a recepção escolhe o tutor, marca os dois pets e o período. Antes de confirmar,
a tela consulta `GET /availability?checkIn=2026-12-10&checkOut=2026-12-15` e mostra canis livres, 5 diárias e
R$ 350,00.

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
2. período válido: saída depois da entrada, entrada não está no passado no fuso de Manaus, até 90 diárias e
   até 1 ano à frente → senão `422`;
3. pets do tutor, 1 ou 2, dois só se forem cachorros → senão `422`;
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
- `CHECK`s de coerência (`nights = check_out - check_in`, `total_amount = nights × daily_rate`).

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

## Onde cada coisa mora

```
api/src/
├── main.ts                  prefixo /api/v1, CORS, Swagger
├── app.module.ts            módulos + guard, pipe e filtro globais
├── config/                  config tipada, validação das envs (Joi), Swagger
├── prisma/                  PrismaModule global; a URL do banco vem do ConfigService
├── common/                  o que todos os módulos usam
│   ├── exceptions/  filters/  pipes/  decorators/  dto/
│   └── test/                helper que sobe a aplicação nos testes e2e
├── utils/
│   ├── constants/           códigos de erro, limites de negócio
│   ├── functions/           funções puras: datas de calendário, centavos, e-mail
│   └── helpers/             tradução de erros do Prisma/PostgreSQL
└── modules/v1/
    ├── auth/  health/  owners/  pets/  health-records/
    ├── kennels/  daily-rates/  availability/
    └── reservations/
        ├── reservations.controller.ts
        ├── reservations.service.ts       consultas
        ├── use-cases/                    criar e cancelar
        ├── dto/
        └── test/
            ├── unit/
            └── e2e/
```

- **Sem repository.** O Prisma já é a camada de acesso a dados; envolvê-lo em outra classe só repetiria
  as mesmas assinaturas.
- **Sem `index.ts`.** Cada import aponta para o arquivo de verdade, com o alias `@/` a partir de `src/`.
- **Versão na pasta.** Uma API v2 seria `modules/v2/`, convivendo com a v1.
- **Testes ao lado do código.** Cada módulo tem `test/unit` (regras e services com dependências simuladas) e
  `test/e2e` (a aplicação inteira contra um PostgreSQL real). Os e2e rodam em série e cada suíte limpa o que usa.
  O teste que importa mais: dezenas de reservas disparadas em paralelo para os mesmos dias nunca ocupam mais
  de 15 canis.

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
│   ├── (app)/               área logada (sidebar)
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
├── components/              ui (shadcn) · form · layout
├── constants/  utils/  config/
└── proxy.ts
```

Cada módulo de tela segue o mesmo caminho até a API: a tela chama uma query em `utils/functions.ts` ou uma
mutation em `hooks/use-<módulo>.ts`; elas usam o service do módulo (`services/<módulo>.ts`), que estende o
`ApiService` e chama o `apiClient`. O `apiClient` fala só com o `/api` do próprio Next, que acrescenta o token
guardado em cookie e repassa para a API. Nenhuma tela chama `fetch` direto.

Formulários validam com Zod antes do envio e, se a API recusar, o erro de cada campo volta para o campo certo.
Página, filtros e ordenação das listagens ficam na URL (nuqs), então uma lista filtrada sobrevive a um recarregamento.

## Subindo

| Arquivo | Sobe |
|---|---|
| `api/docker-compose.yml` | PostgreSQL + API |
| `web/docker-compose.yml` | Front |
| `docker-compose.yml` (raiz) | Tudo, por `include` dos dois |

As imagens são multi-stage, rodam sem root e têm healthcheck. Ao subir, a API aplica as migrations pendentes;
os 15 canis e a diária inicial vêm de uma delas, então existem em qualquer banco que esteja em dia.
O front só sobe depois que a API responde saudável.
