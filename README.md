# PetzIn — Hospedagem de pets

Sistema web para o hotel e creche **PetzIn** substituir a planilha de controle: cadastro de tutores e pets,
histórico médico de cada animal, os 15 canis do hotel e reservas de hospedagem que **nunca aceitam overbooking**,
nem quando duas pessoas reservam ao mesmo tempo.

| | |
|---|---|
| Front-end | http://localhost:3000 |
| API | http://localhost:3333/api/v1 |
| Swagger | http://localhost:3333/api/docs |

## Sumário

- [Como rodar](#como-rodar)
- [Primeiro acesso](#primeiro-acesso)
- [Tecnologias e por quê](#tecnologias-e-por-quê)
- [Arquitetura](#arquitetura)
- [Análise do desafio](#análise-do-desafio)
- [Modelo de dados](#modelo-de-dados)
- [Regras de negócio](#regras-de-negócio)
- [Funcionalidades](#funcionalidades)
- [Testes](#testes)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Documentação](#documentação)
- [Próximos passos](#próximos-passos)

## Como rodar

### Com Docker (recomendado)

**Pré-requisitos:** [Git](https://git-scm.com/) e [Docker](https://docs.docker.com/get-docker/)
com Docker Compose v2. Nada mais precisa estar instalado.

```bash
# 1. Clone o repositório
git clone https://github.com/daviPeter07/Petzin.git petzin
cd petzin

# 2. Suba banco, API e front-end
docker compose up --build
```

A primeira subida leva alguns minutos (download das imagens e build). Está pronto quando, em outro
terminal, `docker compose ps` mostrar `db`, `api` e `web` como `healthy`. Então acesse
**http://localhost:3000**.

Na subida, a API aplica as migrations e cria os 15 canis e a diária inicial (R$ 70,00) automaticamente.
Não é preciso criar nenhum arquivo `.env`.

```bash
docker compose down       # para tudo
docker compose down -v    # para tudo e apaga os dados do banco
```

> **Portas ocupadas?** Os serviços usam 3000 (web), 3333 (API) e 5432 (banco). Para trocar, exporte
> antes de subir, por exemplo: `WEB_PORT=3001 API_PORT=3334 POSTGRES_PORT=5433 docker compose up --build`.

### Subir só uma parte

Cada app tem o próprio `docker-compose.yml`:

```bash
cd api && docker compose up --build    # banco + API
cd web && docker compose up --build    # só o front (aponta para a API em localhost:3333)
```

### Modo desenvolvimento (sem Docker para a API e o front)

**Pré-requisitos:** Node.js 24+, pnpm (`corepack enable`) e Docker (só para o banco).

```bash
# API — terminal 1
cd api
cp .env.example .env
npm install
docker compose up -d db
npm run prisma:deploy
npm run prisma:seed
npm run start:dev            # http://localhost:3333

# Front — terminal 2
cd web
cp .env.example .env.local
pnpm install
pnpm dev                     # http://localhost:3000
```

Detalhes de cada app: [`api/README.md`](api/README.md) e [`web/README.md`](web/README.md).

## Primeiro acesso

1. Abra http://localhost:3000 e clique em **Criar conta** (todo usuário é administrador do hotel).
2. Cadastre um **tutor** e seus **pets**.
3. Em **Nova reserva**, escolha o tutor, os pets e o período: o sistema mostra quantos canis estão livres e o
   valor da estadia antes de confirmar.
4. Na **ficha do pet**, registre vacinas, consultas, medicações e alergias.

Para explorar a API diretamente, use o Swagger: cadastre-se em `POST /auth/register`, copie o `accessToken`
e clique em **Authorize**.

## Tecnologias e por quê

| Camada | Tecnologia | Por quê |
|---|---|---|
| API | **NestJS 11** | Estrutura modular com injeção de dependência e guards, pipes e filters globais: autenticação, validação e tratamento de erros ficam centralizados, não repetidos em cada rota. |
| ORM | **Prisma 6** | Client tipado gerado a partir do schema e migrations versionadas. O que o Prisma não declara (`EXCLUDE`, `CHECK`, triggers) fica em migrations SQL escritas à mão. |
| Banco | **PostgreSQL 17** | É o único banco comum que deixa o próprio banco recusar reservas com períodos sobrepostos (`daterange` + `EXCLUDE USING gist`), que é a regra central do desafio. |
| Front-end | **Next.js 16 + shadcn/ui + Tailwind** | Rotas por pasta (App Router) e componentes acessíveis que ficam no próprio código. A sessão fica em cookie `httpOnly`, guardada pelo servidor do Next. |
| Dados e formulários | **TanStack Query, React Hook Form + Zod, nuqs** | Cache e estados de carregamento sem estado global manual; formulários validados com os mesmos limites da API; filtros na URL. |
| Validação | **class-validator** (API) e **Joi** (variáveis de ambiente) | Erros de entrada respondidos por campo; a API nem sobe com configuração inválida. |
| Autenticação | **Passport + JWT + bcrypt** | Sessão stateless com access e refresh token; senhas nunca guardadas em texto. |
| Testes | **Jest + Supertest** | Testes de unidade das regras e testes e2e da API contra um PostgreSQL real, inclusive de concorrência. |
| Infra | **Docker + Docker Compose** | Um comando sobe o sistema inteiro, igual em qualquer máquina. |

## Arquitetura

```
┌──────────────┐    HTTP/JSON     ┌──────────────────┐     SQL      ┌──────────────┐
│  web (Next)  │ ───────────────▶ │  api (NestJS)    │ ───────────▶ │  PostgreSQL  │
│  :3000       │  Bearer JWT      │  :3333 /api/v1   │   Prisma     │  :5432       │
└──────────────┘                  └──────────────────┘              └──────────────┘
```

- **API em módulos** (`modules/v1/<domínio>`), no padrão do Nest: `controller → service`, com casos de uso
  separados onde a regra é mais rica (criação de reserva).
- **Rotas privadas por padrão** (guard JWT global); as públicas são marcadas com `@Public()`.
- **Um formato único de erro**, com `code` estável: dado inválido nunca vira 500.
- **Overbooking impossível em duas camadas:** a aplicação serializa as reservas com uma trava no PostgreSQL e o
  banco recusa qualquer sobreposição com constraints `EXCLUDE`.

Detalhes em [`docs/arquitetura.md`](docs/arquitetura.md).

## Análise do desafio

O rascunho recebido guarda dono, pets e estadia em um único registro:

```json
{ "id_reserva": 901, "nome_do_dono": "Carlos Almeida", "telefone_dono": "11999999999",
  "nome_do_pet": "Rex e Bolinha", "raca_do_pet": "Labrador e Poodle",
  "data_entrada": "2023-11-10", "data_saida": "2023-11-15",
  "numero_do_canil": 5, "valor_total_pago": 350.00 }
```

Cada campo esconde um problema:

| Campo | O que esconde | No modelo novo |
|---|---|---|
| `nome_do_dono`, `telefone_dono` | Dono copiado em cada reserva, reconhecido só pelo nome | `owners`, referenciado por `owner_id` |
| `nome_do_pet`, `raca_do_pet` | Dois animais num texto, sem espécie | uma linha por animal em `pets`, com `species` |
| `data_entrada`, `data_saida` | Sem validação; não diz se a saída é cobrada | `DATE` com `[entrada, saída)`: R$ 350 ÷ 5 noites = R$ 70 |
| `numero_do_canil` | Número solto: aceita canil 16 e reserva dupla | `kennels` + `EXCLUDE` contra sobreposição |
| `valor_total_pago` | Mistura preço com pagamento, sem a diária, em float | `daily_rate`, `nights`, `total_amount` em `NUMERIC` |
| (ausente) | Sem status: reserva cancelada ainda ocuparia o canil | `status` + `cancelled_at` |

**E se o Carlos mudar de telefone?** Hoje o número está copiado em cada reserva dele, e qualquer uma
esquecida fica com o antigo. No modelo novo, o telefone mora só em `owners.phone`: muda uma linha e todas as
reservas enxergam o número novo.

**Como buscar o histórico médico do Rex?** Hoje o Rex é um pedaço de frase, sem onde pendurar uma vacina.
No modelo novo ele é um registro em `pets`, e o histórico fica em `health_records`:
`GET /api/v1/pets/:id/health-records`.

Análise completa em [`docs/analise-e-modelagem.md`](docs/analise-e-modelagem.md).

## Modelo de dados

```mermaid
erDiagram
    owners ||--o{ pets : "possui"
    owners ||--o{ reservations : "faz"
    pets ||--o{ health_records : "tem"
    kennels ||--o{ reservations : "ocupado por"
    reservations ||--|{ reservation_pets : "hospeda"
    pets ||--o{ reservation_pets : "participa"
```

| Tabela | Conteúdo |
|---|---|
| `owners` | Tutor: nome e telefone (em um único lugar) |
| `pets` | Cada animal: tutor, nome, espécie (`DOG`, `CAT`, `OTHER`) e raça |
| `health_records` | Histórico médico por pet: tipo, data e descrição |
| `kennels` | Os 15 canis, ativos ou não |
| `daily_rates` | Histórico da diária |
| `reservations` | Estadia em um canil: período, diárias, diária usada, total e status |
| `reservation_pets` | Os 1 ou 2 pets de cada reserva |

**Garantido pelo próprio banco:** sem reservas sobrepostas no mesmo canil, sem o mesmo pet em duas reservas
ao mesmo tempo, no máximo 2 pets por canil (e só cachorros dividem), pets sempre do tutor da reserva, saída depois
da entrada e total = diárias × diária.

## Regras de negócio

- **15 canis.** Um canil recebe 1 pet, ou até **2 cachorros do mesmo tutor**. Gatos e outros animais ficam sozinhos.
- **Diária por canil**, não por pet, cobrada por noite: entrada 10/11 e saída 15/11 = 5 diárias.
  O dia de saída libera o canil para uma nova entrada. (O próprio rascunho confirma: R$ 350 ÷ 5 = R$ 70.)
- **Hotel lotado:** a reserva é recusada se nenhum canil estiver livre durante todo o período.
- **O sistema escolhe o canil** livre de menor número.
- **Datas:** entrada não pode ser no passado (fuso de Manaus), máximo de 90 diárias e entrada até 1 ano à frente.
- **Cancelamento** só antes da entrada; a reserva cancelada fica no histórico e libera o canil.
- **A diária é copiada para a reserva:** mudar o preço não altera reservas já feitas.
- **Nada de histórico se perde:** tutor com pets, pet com reservas e reservas não são apagados.

Todas as regras, assunto por assunto: [`docs/requisitos.md`](docs/requisitos.md).

## Funcionalidades

| Tela | O que faz |
|---|---|
| **Painel** | Entradas e saídas do dia e ocupação dos canis |
| **Tutores** | Lista com busca, cadastro, edição e pets de cada tutor |
| **Pets** | Lista com busca e filtro por espécie; ficha do pet com histórico médico e hospedagens |
| **Nova reserva** | Tutor → pets → período → canis livres e valor → confirmar |
| **Reservas** | Lista com filtros por período, tutor, pet e status; cancelamento |
| **Configurações** | Diária atual e histórico; ativar/desativar canis |

## Testes

```bash
cd api
npm test                    # unidade
docker compose up -d db
npm run test:e2e            # e2e contra o PostgreSQL

cd ../web
pnpm test                   # schemas, cliente HTTP e componentes
```

Os testes e2e cobrem os fluxos da API, os códigos de cada erro e a **concorrência**: reservas simultâneas
disputando os últimos canis nunca geram overbooking, e o mesmo pet reservado duas vezes em paralelo gera uma
única reserva.

## Estrutura do repositório

```
petzin/
├── api/                  API NestJS (Dockerfile e docker-compose próprios)
├── web/                  Front-end Next.js (Dockerfile e docker-compose próprios)
├── docs/
│   ├── requisitos.md
│   ├── analise-e-modelagem.md
│   └── arquitetura.md
└── docker-compose.yml    sobe tudo (inclui api/ e web/)
```

## Documentação

- [`docs/requisitos.md`](docs/requisitos.md) — o que a cliente pediu e como o sistema se comporta, assunto por assunto, com as decisões a confirmar com ela.
- [`docs/analise-e-modelagem.md`](docs/analise-e-modelagem.md) — problemas do rascunho, respostas às perguntas do enunciado e modelo corrigido.
- [`docs/arquitetura.md`](docs/arquitetura.md) — o caminho de uma reserva da tela até o banco: camadas, trava contra overbooking e tratamento de erros.
- [`api/README.md`](api/README.md) — variáveis de ambiente, scripts e rotas da API.
- [`web/README.md`](web/README.md) — front-end.

## Próximos passos

- **Pagamentos e saldo:** separar o valor da estadia do que foi pago (sinal, pagamento parcial).
- **Ciclo de vida da estadia:** check-in, check-out antecipado e no-show.
- **Alteração de reservas:** estender ou encurtar o período mantendo o canil, quando livre.
- **Papéis de acesso:** distinguir proprietária e recepção.
- **Recuperação de senha e notificações** por e-mail ou WhatsApp.
