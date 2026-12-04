# PetzIn — API

API REST do sistema de hospedagem de pets PetzIn: tutores, pets, histórico médico, canis, diária e reservas
sem overbooking.

- **Base URL:** `http://localhost:3333/api/v1`
- **Swagger:** `http://localhost:3333/api/docs`

Arquitetura detalhada em [`../docs/arquitetura.md`](../docs/arquitetura.md) e modelagem em
[`../docs/analise-e-modelagem.md`](../docs/analise-e-modelagem.md).

## Sumário

- [Rodar com Docker](#rodar-com-docker)
- [Rodar em modo desenvolvimento](#rodar-em-modo-desenvolvimento)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts](#scripts)
- [Testes](#testes)
- [Tecnologias](#tecnologias)
- [Estrutura](#estrutura)
- [Autenticação](#autenticação)
- [Rotas](#rotas)
- [Erros](#erros)

## Rodar com Docker

Pré-requisito: [Docker](https://docs.docker.com/get-docker/) com Docker Compose v2.

```bash
cd api
docker compose up --build
```

Sobe o PostgreSQL, o MinIO (fotos dos pets) e a API. Na subida, a API aplica as migrations e cria os 15 canis e a diária inicial
(R$ 70,00). Pronto quando `docker compose ps` mostrar os dois serviços como `healthy`:

```bash
curl http://localhost:3333/api/v1/health
# {"status":"ok","database":"ok","timestamp":"..."}
```

Não é preciso criar `.env` para rodar com Docker: o compose já traz valores de desenvolvimento.
Para mudar portas ou segredos, crie um `.env` (veja [Variáveis de ambiente](#variáveis-de-ambiente)).

Para parar: `docker compose down` (adicione `-v` para apagar também os dados do banco).

## Rodar em modo desenvolvimento

Pré-requisitos: Node.js 24+ e Docker (só para o banco).

```bash
cd api
cp .env.example .env              # 1. variáveis de ambiente
npm install                       # 2. dependências
docker compose up -d db minio     # 3. PostgreSQL (5432) e MinIO (9000, console 9001)
npm run prisma:deploy             # 4. aplica as migrations (inclui os 15 canis e a diária inicial)
npm run prisma:seed               # 5. opcional: dados de exemplo e o login do SEED_USER_* do .env
npm run start:dev                 # 6. API em http://localhost:3333 com hot reload
```

> Se a porta 5432 já estiver em uso, troque `POSTGRES_PORT` e a porta da `DATABASE_URL` no `.env`.

## Variáveis de ambiente

Validadas no boot com Joi: a API não sobe com configuração faltando ou inválida.

| Variável | Padrão | Descrição |
|---|---|---|
| `NODE_ENV` | `development` | `development`, `production` ou `test` |
| `PORT` | `3333` | Porta HTTP |
| `API_PREFIX` | `api/v1` | Prefixo das rotas |
| `API_DOCS_PATH` | `api/docs` | Caminho do Swagger |
| `SWAGGER_ENABLED` | `true` | Liga/desliga o Swagger |
| `CORS_ORIGINS` | `http://localhost:3000` | Origens permitidas, separadas por vírgula |
| `HOTEL_TIMEZONE` | `America/Manaus` | Fuso usado para calcular "hoje" nas regras de reserva |
| `DATABASE_URL` | — | Conexão PostgreSQL (**obrigatória**) |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` / `POSTGRES_PORT` | `petzin` / `petzin` / `petzin` / `5432` | Usadas pelo docker-compose |
| `JWT_SECRET` | — | Segredo do access token, mín. 32 caracteres (**obrigatória**) |
| `JWT_REFRESH_SECRET` | — | Segredo do refresh token, mín. 32 caracteres (**obrigatória**) |
| `JWT_EXPIRES_IN` | `1d` | Validade do access token |
| `JWT_REFRESH_EXPIRES_IN` | `7d` | Validade do refresh token |
| `SEED_USER_EMAIL` / `SEED_USER_PASSWORD` / `SEED_USER_NAME` | — | Login criado pelo `npm run prisma:seed`; sem e-mail e senha, o seed não cria usuário |
| `STORAGE_ENDPOINT` | `http://localhost:9000` | Endereço S3 que a API usa para gravar as fotos (no Docker, `http://minio:9000`) |
| `STORAGE_PUBLIC_URL` | `http://localhost:9000` | Endereço que o navegador usa para ver as fotos |
| `STORAGE_BUCKET` / `STORAGE_REGION` | `petzin` / `us-east-1` | Bucket (criado pela API na subida, com leitura pública) e região |
| `STORAGE_ACCESS_KEY` / `STORAGE_SECRET_KEY` | — | Credenciais do MinIO (**obrigatórias**) |
| `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD` / `MINIO_PORT` / `MINIO_CONSOLE_PORT` | `petzin` / `petzin-minio-dev` / `9000` / `9001` | Usadas pelo docker-compose; console em `http://localhost:9001` |

Em produção, gere os segredos com `openssl rand -hex 32`.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run start:dev` | API com hot reload |
| `npm run build` / `npm run start:prod` | Build e execução de produção |
| `npm run prisma:migrate -- --name <nome>` | Cria e aplica uma migration (desenvolvimento) |
| `npm run prisma:deploy` | Aplica migrations pendentes |
| `npm run prisma:seed` | Dados de exemplo (tutores, pets, histórico médico, reservas passadas, de hoje e futuras) e o login do `.env`; recusa se já houver tutores, `-- --reset` apaga e recria |
| `npm run prisma:generate` | Gera o Prisma Client |
| `npm run prisma:studio` | Interface visual do banco |
| `npm test` | Testes de unidade |
| `npm run test:e2e` | Testes e2e contra o PostgreSQL |
| `npm run test:cov` | Cobertura dos testes de unidade |
| `npm run lint` / `npm run typecheck` | ESLint e checagem de tipos |

## Testes

```bash
npm test                    # unidade: não precisa de banco
docker compose up -d db minio   # e2e: precisa do PostgreSQL e do MinIO no ar
npm run test:e2e                # usa o banco petzin_test, nunca o de desenvolvimento
```

Os testes ficam dentro de cada módulo, em `test/unit` e `test/e2e`. Os e2e sobem a aplicação inteira
contra um PostgreSQL real e rodam em série; cada suíte limpa as tabelas que usa. Por isso rodam num
banco separado: `DATABASE_URL_TEST` ou, sem ela, o banco do `DATABASE_URL` com `_test` no nome
(`petzin_test`), criado e migrado sozinho antes da primeira suíte. Destaques:

- todos os códigos de erro das rotas (400, 401, 404, 409, 422);
- reservas simultâneas disputando os últimos canis: exatamente a capacidade é aceita, o resto recebe `HOTEL_FULL`;
- o mesmo pet reservado duas vezes em paralelo: só uma reserva é criada;
- dia de saída liberando o canil para uma entrada no mesmo dia.

## Tecnologias

| Tecnologia | Por quê |
|---|---|
| **NestJS 11** | Estrutura modular, injeção de dependência e guards/pipes/filters globais: autenticação, validação e tratamento de erros ficam em um lugar só, não repetidos em cada rota. |
| **Prisma 6** | Client tipado a partir do schema e migrations versionadas. O que o Prisma não declara (`EXCLUDE`, `CHECK`, triggers) vai em migrations SQL escritas à mão. |
| **PostgreSQL 17** | `daterange` + `EXCLUDE USING gist` permitem que o próprio banco recuse reservas sobrepostas — a regra central do desafio. Advisory locks resolvem a concorrência sem tabelas extras. |
| **class-validator** | Validação declarativa dos DTOs, com erros por campo. |
| **Joi** | Validação das variáveis de ambiente no boot. |
| **Passport + JWT + bcrypt** | Autenticação stateless com access e refresh token; senhas com hash. |
| **Swagger** | Documentação interativa gerada a partir do código. |
| **Jest + Supertest** | Testes de unidade e e2e contra banco real. |
| **Docker** | Um comando sobe banco e API com a mesma configuração em qualquer máquina. |

## Estrutura

```
api/
├── prisma/
│   ├── schema.prisma
│   └── migrations/              migrations versionadas (SQL escrito à mão e os 15 canis + diária inicial)
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── config/                  app.config · env.validation · swagger.config
│   ├── prisma/                  PrismaModule · PrismaService
│   ├── common/                  exceptions · filters · pipes · decorators · dto · test
│   ├── utils/                   constants · functions · helpers
│   └── modules/v1/
│       ├── auth/  health/  owners/  pets/  health-records/
│       ├── kennels/  daily-rates/  availability/  reservations/
│       └── <módulo>/test/{unit,e2e}/
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

Imports entre pastas usam o alias `@/` (= `src/`).

## Autenticação

Todas as rotas são privadas, exceto `register`, `login`, `refresh` e `health`.

```bash
# 1. cadastro (ou login) → devolve accessToken e refreshToken
curl -X POST http://localhost:3333/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Ana Souza","email":"ana@petzin.com","password":"senha-segura"}'

# 2. use o accessToken nas demais rotas
curl http://localhost:3333/api/v1/owners -H 'Authorization: Bearer <accessToken>'
```

No Swagger, clique em **Authorize** e cole o `accessToken`.

## Rotas

Prefixo: `/api/v1`. Listagens aceitam `page`, `perPage`, `search`, `sort` e `order` e devolvem
`{ data, meta: { currentPage, lastPage, perPage, total } }`.

### Auth e saúde

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/auth/register` | Cadastra usuário e devolve os tokens (público) |
| `POST` | `/auth/login` | Autentica e devolve os tokens (público) |
| `POST` | `/auth/refresh` | Renova os tokens (público) |
| `POST` | `/auth/logout` | Encerra a sessão |
| `GET` | `/auth/me` | Usuário autenticado |
| `GET` | `/health` | Estado da API e do banco (público) |

### Tutores

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/owners?search=&hasPets=&createdWithin=&sort=name\|petsCount\|createdAt` | Lista tutores (busca por nome ou telefone, com ou sem máscara; `hasPets=true\|false`; `createdWithin=7\|30\|90` dias) |
| `GET` | `/owners/summary` | Indicadores: tutores, pets, tutores sem pet e novos em 30 dias |
| `POST` | `/owners` | Cadastra tutor (`name`, `phone`; o telefone é guardado só com os dígitos) e, opcionalmente, os pets dele no mesmo envio (`pets: [{ name, speciesId, breed? }]`, até 10) |
| `GET` | `/owners/:id` | Tutor com seus pets |
| `PATCH` | `/owners/:id` | Atualiza tutor — ex.: o novo telefone do Carlos |
| `DELETE` | `/owners/:id` | Remove tutor sem pets (`204`; `409 OWNER_HAS_PETS`) |

### Pets e histórico médico

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/species` | Espécies cadastradas, em ordem alfabética, com quantos pets cada uma tem |
| `POST` | `/species` | Cadastra espécie com `{ "name": "Coelho" }` (`409 SPECIES_ALREADY_EXISTS`, sem diferenciar maiúsculas); só Cachorro divide canil |
| `GET` | `/pets?search=&speciesId=&ownerId=&sort=name\|owner\|createdAt` | Lista pets (`search` busca pelo nome do pet ou do tutor) |
| `GET` | `/pets/summary` | Total de pets e quantos de cada espécie |
| `POST` | `/pets` | Cadastra pet (`ownerId`, `name`, `speciesId`, `breed?`) |
| `GET` | `/pets/:id` | Pet com tutor (nome e telefone) |
| `PATCH` | `/pets/:id` | Atualiza pet; trocar a espécie para uma que não divide canil é `422 PET_SHARES_KENNEL` enquanto ele divide canil numa reserva confirmada que ainda não terminou |
| `DELETE` | `/pets/:id` | Remove pet sem histórico médico (`204`; `409 PET_HAS_HEALTH_RECORDS`); com o módulo de reservas, também sem hospedagens (`409 PET_HAS_RESERVATIONS`) |
| `PUT` | `/pets/:id/photo` | Envia ou troca a foto (`multipart`, campo `photo`; JPG, PNG ou WebP até 5 MB → 800×800 WebP; `413`, `422 PET_PHOTO_UNSUPPORTED`) |
| `DELETE` | `/pets/:id/photo` | Remove a foto (`204`) |
| `GET` | `/pets/:id/health-records?type=` | **Histórico médico do pet**, mais recente primeiro |
| `POST` | `/pets/:id/health-records` | Registra vacina, consulta, medicação, alergia ou observação (`type`, `recordedOn`, `description`; data futura é `422 HEALTH_RECORD_IN_FUTURE`) |
| `DELETE` | `/pets/:id/health-records/:recordId` | Remove um registro lançado por engano (`204`) |

### Canis, diária e disponibilidade

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/kennels` | Os canis com a ocupação de hoje (`FREE`, `OCCUPIED`, `INACTIVE`), a estadia atual e a próxima |
| `PATCH` | `/kennels/:id` | Ativa/desativa com `{ "active": false }` (`409 KENNEL_HAS_RESERVATIONS` se houver reserva em andamento ou futura); usa a mesma trava da agenda que a criação de reservas |
| `GET` | `/daily-rates/current` | Diária atual |
| `GET` | `/daily-rates` | Histórico de diárias, da mais recente para a mais antiga (paginado) |
| `POST` | `/daily-rates` | Define nova diária com `{ "amount": "75.00" }` (string decimal); não altera reservas existentes (`422 DAILY_RATE_UNCHANGED` se for o valor atual) |
| `GET` | `/availability?checkIn=&checkOut=` | Canis livres, diárias e valor da estadia |

### Calendário

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/calendar/today` | Hoje no fuso do hotel (`{ "today": "2026-12-04", "timeZone": "America/Manaus" }`); o front usa esta data para entrada no passado e filtros |

### Painel

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/dashboard?period=7\|30\|90\|all` | Receita e reservas das estadias que começaram no período (com o período anterior para comparar, e as datas de cada um em `comparison`; `all` é todo o histórico, sem comparação), pets que entram e saem hoje, receita por dia, reservas por mês (últimos 6), ocupação de hoje e estadias por espécie; canceladas ficam de fora |

### Reservas

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/reservations?search=&owner=&pet=&checkIn=&checkOut=&checkInFrom=&checkInTo=&status=&from=&to=&ownerId=&petId=&sort=code\|checkIn\|checkOut\|total` | Lista reservas (`search` por tutor, pet ou número; `owner`/`pet` pelo nome; `checkIn`/`checkOut` numa data exata; `checkInFrom`/`checkInTo` entrada num intervalo; `status` CONFIRMED, IN_PROGRESS, COMPLETED, CANCELLED ou ACTIVE (todas menos as canceladas), calculado no fuso do hotel; `from`/`to` pegam estadias que tocam o período) |
| `GET` | `/reservations/summary?from=` | Indicadores: reservas e receita do período, pets hospedados hoje, entradas e saídas do dia, e `today` (hoje no fuso do hotel) |
| `GET` | `/reservations/:id` | Detalhe da reserva |
| `POST` | `/reservations` | Cria reserva |
| `PATCH` | `/reservations/:id/cancel` | Cancela (só antes da entrada) |

Criar reserva:

```bash
curl -X POST http://localhost:3333/api/v1/reservations \
  -H 'Authorization: Bearer <accessToken>' -H 'Content-Type: application/json' \
  -d '{"ownerId":"<id>","petIds":["<rex>","<bolinha>"],"checkIn":"2026-12-10","checkOut":"2026-12-15"}'
```

```json
{
  "id": "…",
  "status": "CONFIRMED",
  "checkIn": "2026-12-10",
  "checkOut": "2026-12-15",
  "nights": 5,
  "dailyRate": "70.00",
  "totalAmount": "350.00",
  "kennel": { "id": "…", "number": 1 },
  "owner": { "id": "…", "name": "Carlos Almeida", "phone": "11999999999" },
  "pets": [
    { "id": "…", "name": "Bolinha", "species": { "id": "…", "name": "Cachorro", "canShareKennel": true }, "breed": "Poodle" },
    { "id": "…", "name": "Rex", "species": { "id": "…", "name": "Cachorro", "canShareKennel": true }, "breed": "Labrador" }
  ]
}
```

O canil é escolhido automaticamente (o livre de menor número). A reserva é recusada quando:

| Situação | Resposta |
|---|---|
| Tutor ou pet inexistente | `404 RESOURCE_NOT_FOUND` |
| Data inválida (`2026-02-30`), formato errado, campo desconhecido | `400 VALIDATION_FAILED` |
| Saída igual ou anterior à entrada | `422 INVALID_STAY_PERIOD` |
| Entrada no passado | `422 CHECK_IN_IN_PAST` |
| Mais de 90 diárias / entrada a mais de 1 ano | `422 STAY_TOO_LONG` / `422 CHECK_IN_TOO_FAR` |
| Pet de outro tutor | `422 PET_OWNER_MISMATCH` |
| Mais de 2 pets, ou 2 pets que não são cachorros | `422 TOO_MANY_PETS` / `422 KENNEL_SHARING_DOGS_ONLY` |
| Pet já hospedado no período | `409 PET_ALREADY_BOOKED` |
| Nenhum canil livre no período | `409 HOTEL_FULL` |
| Agenda ocupada por outra operação por tempo demais | `409 SCHEDULE_BUSY` |

## Erros

Todas as respostas de erro seguem o mesmo formato:

```json
{
  "statusCode": 400,
  "code": "VALIDATION_FAILED",
  "message": "Os dados enviados são inválidos.",
  "errors": [{ "field": "checkIn", "messages": ["checkIn deve ser uma data no formato AAAA-MM-DD"] }],
  "path": "/api/v1/reservations",
  "timestamp": "2026-12-03T18:00:00.000Z"
}
```

- `code` é estável e pode ser usado pelo front; `message` é para pessoas.
- `details` traz dados do erro de negócio (ex.: o período do `HOTEL_FULL`); `errors`, os erros por campo.
- Erros do banco causados pelos dados viram 4xx; um 500 só acontece em falha inesperada, com os detalhes apenas no log.
