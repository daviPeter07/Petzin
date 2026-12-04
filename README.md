<div align="center">

# 🐾 PetzIn

**Sistema de hospedagem de pets para o hotel e creche PetzIn**

Tutores, pets, histórico médico, canis e reservas que nunca aceitam overbooking,
nem quando duas pessoas reservam ao mesmo tempo.

![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

[Como rodar](#-como-rodar) ·
[Arquitetura](#-arquitetura) ·
[Modelo de dados](#-modelo-de-dados) ·
[Regras de negócio](#-regras-de-negócio) ·
[Documentação](#-documentação)

<img src="docs/assets/login.png" alt="Tela de login do PetzIn" width="820" />

</div>

---

## 🧱 Stack

### Banco e API

- **PostgreSQL 17:** a regra mais importante do hotel, nunca dois pets no mesmo canil ao mesmo tempo, vira uma
  restrição do próprio banco (`EXCLUDE` com `daterange`), valendo até para quem escreve direto nele. Dinheiro em
  `NUMERIC`, sem erro de arredondamento.
- **Prisma 6:** o esquema do banco fica versionado em migrations, e os tipos gerados a partir dele chegam ao
  código, então um campo renomeado quebra na compilação e não em produção.
- **NestJS 11:** facilita o **monolito organizado**. Cada assunto (tutores, pets, reservas, canis…) é um módulo
  com controller, service e testes, tudo no mesmo processo e no mesmo deploy, sem a complexidade de serviços
  separados. Se um módulo crescer demais, já está isolado para ser separado depois. Pipe e filtro globais deixam a
  validação e o formato de erro iguais em toda rota, e Passport + JWT cuidam do login (access e refresh).
- **MinIO + sharp:** as fotos dos pets passam pela API, que confere o formato do arquivo, corta e converte para
  WebP 800×800 antes de gravar num armazenamento compatível com S3.

### Front-end

- **Next.js 16:**
  - **Cache sob controle:** dá para decidir, por tela e por dado, o que é guardado e o que é sempre buscado de
    novo (Cache Components), sem carregar nem dado velho nem refazer chamada à toa.
  - **Cookies e sessão:** as rotas `/api` do próprio Next guardam os tokens em cookie `httpOnly` e repassam as
    chamadas para a API, então o navegador nunca vê o token.
  - **Ecossistema:** roda sobre o React, com uma enorme variedade de bibliotecas prontas para formulários,
    tabelas, gráficos e componentes.
- **TanStack Query + nuqs:** cache das chamadas à API; página, ordenação e filtros das listagens ficam na URL,
  então dá para recarregar e compartilhar o link de uma tabela já filtrada.
- **React Hook Form + Zod, shadcn/ui, Tailwind 4, Recharts:** formulários com validação tipada, componentes
  acessíveis para montar as telas e gráficos do painel.

### Testes e infraestrutura

- **Jest + Supertest** na API, contra um PostgreSQL de verdade (inclusive reservas simultâneas), e **Vitest +
  Testing Library** no front, nos componentes e nas regras de tela.
- **Docker Compose:** `docker compose up --build` sobe banco, armazenamento, API e front de uma vez, e cada parte
  também sobe sozinha.

## 🚀 Como rodar

### Com Docker (recomendado)

Só precisa de [Git](https://git-scm.com/) e [Docker](https://docs.docker.com/get-docker/) com Compose v2.

```bash
git clone https://github.com/daviPeter07/Petzin.git petzin
cd petzin
docker compose up --build
```

A primeira subida leva alguns minutos. Quando `docker compose ps` mostrar `db`, `api` e `web` como `healthy`,
o sistema está no ar. Na subida, a API aplica as migrations e cria os canis e a diária inicial (R$ 70,00).

| Serviço | Endereço |
|---|---|
| Front-end | http://localhost:3000 |
| API | http://localhost:3333/api/v1 |
| Swagger | http://localhost:3333/api/docs |

```bash
docker compose down       # para tudo
docker compose down -v    # para tudo e apaga os dados do banco
```

> [!TIP]
> Portas ocupadas? Troque antes de subir:
> `WEB_PORT=3001 API_PORT=3334 POSTGRES_PORT=5433 docker compose up --build`.

<details>
<summary><b>Subir só uma parte</b></summary>

Cada app tem o próprio `docker-compose.yml`:

```bash
cd api && docker compose up --build    # banco + API
cd web && docker compose up --build    # só o front (aponta para a API em localhost:3333)
```

</details>

<details>
<summary><b>Desenvolvimento local com scripts globais</b></summary>

Requisitos: Node.js 24+, npm, pnpm (`corepack enable`) e Docker com Compose v2.

Na raiz do repositório, prepare os arquivos de ambiente e instale as dependências:

```bash
cp api/.env.example api/.env
cp web/.env.example web/.env.local
npm run install:all
```

Depois, execute `npm run dev`. O comando sobe PostgreSQL e MinIO pelo Docker, aplica as migrations e inicia a API e o front em modo de desenvolvimento. Pressione `Ctrl+C` para encerrar os dois processos.

Para iniciar apenas uma aplicação, use `npm run dev:api` ou `npm run dev:web`. Para parar os serviços locais de infraestrutura, use `npm run db:down`.

</details>

### Primeiro acesso

1. Abra http://localhost:3000 e clique em **Criar conta**. Todo usuário é administrador do hotel.
2. Cadastre um **tutor** e os **pets** dele.
3. Em **Nova reserva**, escolha o tutor, os pets e o período. Antes de confirmar, o sistema mostra quantos
   canis estão livres e o valor da estadia.
4. Na **ficha do pet**, registre vacinas, consultas, medicações e alergias.

Para usar a API direto pelo Swagger: cadastre-se em `POST /auth/register`, copie o `accessToken` e clique em
**Authorize**.

## 🏗️ Arquitetura

```mermaid
flowchart LR
    browser([Navegador]) -->|cookie httpOnly| web["web · Next.js<br/>:3000"]
    web -->|Bearer JWT| api["api · NestJS<br/>:3333/api/v1"]
    api -->|Prisma| db[(PostgreSQL<br/>:5432)]
```

- **API em módulos** (`modules/v1/<domínio>`): `controller → service`, com casos de uso separados onde a regra
  é mais rica, como criar e cancelar reserva.
- **Rotas privadas por padrão:** guard JWT global, e as públicas são marcadas com `@Public()`.
- **Um formato único de erro**, com `code` estável. Dado inválido nunca vira 500.
- **O navegador só fala com o Next**, que guarda os tokens em cookie e repassa as chamadas para a API.

Detalhes em [`docs/arquitetura.md`](docs/arquitetura.md).

## 🔍 Análise do rascunho

O rascunho recebido guarda dono, pets e estadia em um único registro:

```json
{ "id_reserva": 901, "nome_do_dono": "Carlos Almeida", "telefone_dono": "11999999999",
  "nome_do_pet": "Rex e Bolinha", "raca_do_pet": "Labrador e Poodle",
  "data_entrada": "2023-11-10", "data_saida": "2023-11-15",
  "numero_do_canil": 5, "valor_total_pago": 350.00 }
```

| Campo | O que esconde | No modelo novo |
|---|---|---|
| `nome_do_dono`, `telefone_dono` | Dono copiado em cada reserva, reconhecido só pelo nome | `owners`, referenciado por `owner_id` |
| `nome_do_pet`, `raca_do_pet` | Dois animais num texto, sem espécie | uma linha por animal em `pets`, com a espécie (`species`) |
| `data_entrada`, `data_saida` | Sem validação; não diz se a saída é cobrada | `DATE` com `[entrada, saída)`: R$ 350 ÷ 5 noites = R$ 70 |
| `numero_do_canil` | Número solto: aceita canil inexistente e reserva dupla | `kennels` + `EXCLUDE` contra sobreposição |
| `valor_total_pago` | Mistura preço com pagamento, sem a diária, em float | `daily_rate`, `nights`, `total_amount` em `NUMERIC` |
| (ausente) | Sem status: reserva cancelada ainda ocuparia o canil | `status` + `cancelled_at` |

> **E se o Carlos mudar de telefone?** Hoje o número está copiado em cada reserva dele, e qualquer uma
> esquecida fica com o antigo. No modelo novo, o telefone mora só em `owners.phone`: muda uma linha e todas as
> reservas enxergam o número novo.

> **Como buscar o histórico médico do Rex?** Hoje o Rex é um pedaço de frase, sem onde pendurar uma vacina.
> No modelo novo ele é um registro em `pets`, e o histórico fica em `health_records`:
> `GET /api/v1/pets/:id/health-records`.

Análise completa em [`docs/analise-e-modelagem.md`](docs/analise-e-modelagem.md).

## 🗄️ Modelo de dados

```mermaid
erDiagram
    owners ||--o{ pets : "possui"
    owners ||--o{ reservations : "faz"
    pets ||--o{ health_records : "tem"
    kennels ||--o{ reservations : "ocupado por"
    reservations ||--|{ reservation_pets : "hospeda"
    pets ||--o{ reservation_pets : "participa"
    species ||--o{ pets : "classifica"

    owners {
        uuid id PK
        varchar name
        varchar phone "só dígitos"
    }
    species {
        uuid id PK
        varchar name "único"
        boolean can_share_kennel
    }
    pets {
        uuid id PK
        uuid owner_id FK
        uuid species_id FK
        varchar name
        varchar breed "opcional"
    }
    health_records {
        uuid id PK
        uuid pet_id FK
        enum type "VACCINE | CONSULTATION | MEDICATION | ALLERGY | NOTE"
        text description
        date recorded_on
    }
    kennels {
        uuid id PK
        smallint number "único"
        boolean active
    }
    daily_rates {
        uuid id PK
        numeric amount
        timestamptz created_at
    }
    reservations {
        uuid id PK
        uuid owner_id FK
        uuid kennel_id FK
        date check_in
        date check_out
        int nights
        numeric daily_rate "cópia da diária"
        numeric total_amount
        enum status "CONFIRMED | CANCELLED"
        timestamptz cancelled_at
    }
    reservation_pets {
        uuid reservation_id PK, FK
        uuid pet_id PK, FK
        uuid owner_id FK
        smallint slot "1 ou 2"
        date check_in
        date check_out
        enum status
    }
```

## 📋 Regras de negócio

- **Canis:** o hotel tem 15. Cada um recebe 1 pet, ou até **2 cachorros do mesmo tutor**; gatos e outros
  animais ficam sozinhos. Um pet que divide canil em reserva ainda em aberto não pode ter a espécie trocada para
  uma que não divide.
- **Diária por canil**, não por pet, cobrada por noite: entrada 10/11 e saída 15/11 são 5 diárias. O dia de
  saída já libera o canil para outra entrada.
- **Hotel lotado:** a reserva é recusada se nenhum canil ficar livre durante todo o período.
- **O sistema escolhe o canil** livre de menor número.
- **Datas:** entrada não pode ser no passado (fuso de Manaus), no máximo 90 diárias e entrada até 1 ano à frente.
- **Cancelamento** só antes da entrada; a reserva cancelada fica no histórico e libera o canil.
- **A diária é copiada para a reserva:** mudar o preço não altera reservas já feitas.
- **Nada se perde:** tutor com pets, pet com reservas e as próprias reservas nunca são apagados.

Todas as regras, assunto por assunto: [`docs/requisitos.md`](docs/requisitos.md).

## 🖥️ Funcionalidades

| Tela | O que faz |
|---|---|
| **Painel** | Entradas e saídas do dia e ocupação dos canis |
| **Tutores** | Lista com busca, cadastro em duas etapas (tutor e os pets dele), edição e pets de cada tutor; telefone abre o WhatsApp |
| **Pets** | Lista com busca e filtro por espécie; ficha com histórico médico e hospedagens; espécie nova cadastrada no próprio formulário |
| **Nova reserva** | Tutor (com atalho para cadastrar) → pets → período → canis livres e valor → confirmar |
| **Reservas** | Filtros por período, tutor, pet, entrada, saída e status; canil com link para o quadro; cancelamento |
| **Configurações** | Diária atual e histórico; ativar e desativar canis |

## 🧪 Scripts globais

Execute os comandos a partir da raiz do repositório:

```bash
npm test                       # testes unitários da API e do front + E2E da API
npm run test:unit              # somente testes unitários
npm run test:api               # testes unitários da API
npm run test:web               # testes do front
npm run test:e2e               # suíte E2E; inicia PostgreSQL e MinIO automaticamente
npm run test:concurrency       # somente os cenários de reservas simultâneas
npm run test:cov               # cobertura dos testes unitários da API
npm run test:cov:e2e           # cobertura dos testes E2E da API
npm run build                  # build da API e do front
npm run lint                   # lint da API e do front
npm run typecheck              # checagem de tipos da API e do front
```

O comando `test:concurrency` executa somente dois cenários: 20 reservas disputando os 15 canis e cinco reservas simultâneas para o mesmo pet. A suíte E2E usa um banco separado (`petzin_test`).

### Como interpretar a cobertura

`npm run test:cov` mede a cobertura dos testes unitários da API. As linhas vermelhas no relatório HTML indicam linhas executáveis que os testes não alcançaram; isso não significa, por si só, que houve falha. Branches parcialmente cobertos também podem aparecer destacados.

A cobertura unitária e a cobertura E2E são geradas separadamente. Abra `api/coverage/lcov-report/index.html` para a unitária e `api/coverage/e2e/lcov-report/index.html` para a E2E. A configuração exclui arquivos de teste e declarações de tipo do cálculo.

## 📁 Estrutura

```
petzin/
├── api/                  API NestJS (Dockerfile e compose próprios)
├── web/                  Front-end Next.js (Dockerfile e compose próprios)
├── docs/                 requisitos, análise e modelagem, arquitetura
└── docker-compose.yml    sobe tudo (inclui api/ e web/)
```

## 📚 Documentação

| Documento | O que tem |
|---|---|
| [`docs/requisitos.md`](docs/requisitos.md) | O que a cliente pediu e como o sistema se comporta, com as decisões a confirmar |
| [`docs/analise-e-modelagem.md`](docs/analise-e-modelagem.md) | Problemas do rascunho, respostas às perguntas e modelo corrigido |
| [`docs/arquitetura.md`](docs/arquitetura.md) | O caminho de uma reserva da tela ao banco: camadas, trava e erros |
| [`api/README.md`](api/README.md) | Variáveis de ambiente, scripts e rotas da API |
| [`web/README.md`](web/README.md) | Estrutura do front, sessão e conexão com a API |

## 🔭 Próximos passos

- **Pagamentos e saldo:** separar o valor da estadia do que foi pago (sinal, pagamento parcial).
- **Ciclo de vida da estadia:** check-in, check-out antecipado e no-show.
- **Alteração de reservas:** estender ou encurtar o período mantendo o canil, quando livre.
- **Papéis de acesso:** distinguir proprietária e recepção.
- **Recuperação de senha e notificações** por e-mail ou WhatsApp.
