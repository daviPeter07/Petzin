# PetzIn — Web

Interface do PetzIn em Next.js: login, tutores, pets, histórico médico, reservas e configurações do hotel.

- **URL:** `http://localhost:3000`
- Consome a API do PetzIn ([`../api`](../api/README.md)).

## Rodar com Docker

Com a API já no ar em `localhost:3333`:

```bash
cd web
docker compose up --build
```

Para subir banco, API e front juntos, use o `docker compose up --build` da raiz do repositório.

## Rodar em modo desenvolvimento

Pré-requisitos: Node.js 24+, pnpm (`corepack enable`) e a API rodando.

```bash
cd web
cp .env.example .env.local
pnpm install
pnpm dev
```

| Variável | Padrão | Descrição |
|---|---|---|
| `API_URL` | `http://localhost:3333/api/v1` | Endereço da API, usado só no servidor do Next |
| `WEB_PORT` | `3000` | Porta publicada pelo docker-compose |
| `WEB_API_URL` | `http://host.docker.internal:3333/api/v1` | `API_URL` usada pelo docker-compose isolado |

## Scripts

| Comando | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` / `pnpm start` | Build e execução de produção |
| `pnpm test` / `pnpm test:watch` | Testes (Vitest + Testing Library) |
| `pnpm lint` / `pnpm typecheck` / `pnpm format` | ESLint, tipos e Prettier |

## Tecnologias

| Tecnologia | Por quê |
|---|---|
| **Next.js 16** (App Router) | Rotas por pasta, layouts compartilhados e route handlers para guardar a sessão no servidor. |
| **shadcn/ui** + **Tailwind CSS 4** | Componentes acessíveis que ficam no próprio código e podem ser ajustados. |
| **lucide-react** | Ícones. |
| **TanStack Query** | Cache, carregamento, erro e invalidação dos dados da API sem estado global manual. |
| **React Hook Form** + **Zod** | Formulários validados antes do envio, com os mesmos limites da API; erros da API aparecem no campo certo. |
| **nuqs** | Filtros e paginação na URL: dá para recarregar ou compartilhar uma lista filtrada. |
| **Vitest** + **Testing Library** | Testes de schemas, cliente HTTP e componentes do ponto de vista do usuário. |

## Como a sessão funciona

O navegador nunca vê os tokens da API.

```
navegador ──/api/*──▶ Next (route handlers) ──Bearer──▶ API
              cookies httpOnly
```

1. Login e cadastro passam por `/api/auth/login` e `/api/auth/register`. O Next chama a API e guarda o access e o
   refresh token em cookies `httpOnly`, fora do alcance de JavaScript.
2. As demais chamadas vão para `/api/<rota>`. O route handler `app/api/[...path]` lê o cookie, repassa para a API
   com o token e devolve a resposta como veio.
3. Se a API responder 401, o handler renova a sessão com o refresh token uma vez e repete a chamada.
   Se a renovação falhar, apaga os cookies e a tela volta para o login.
4. O `proxy.ts` redireciona para `/login` quem não tem sessão, guardando a página de origem em `?next=`.

Como tudo passa pelo próprio Next, o navegador não faz chamadas para outra origem e não precisa de CORS.

## Estrutura

```
src/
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

### Como um módulo se conecta

```
app/(app)/owners/page.tsx
  └─ utils/functions.ts  useOwnersPage(params) ── useQuery ─┐
  └─ hooks/use-owners.ts useDeleteOwner() ─── useMutation ──┤
                                                            ▼
services/owners.ts   class OwnerService extends ApiService<Owner> { basePath: '/owners' }
                                                            ▼
lib/apiClient.ts     fetch('/api/owners?page=1&perPage=25')
                                                            ▼
app/api/[...path]    + Bearer do cookie ──▶ API /api/v1/owners
```

- Cada tela mora na pasta da própria rota. Só `page.tsx`, `layout.tsx` e `route.ts` viram rota; `components/`, `utils/` e `test/` ao lado deles não.
- O que é usado por mais de uma rota do mesmo grupo sobe um nível (ex.: `app/(auth)/utils/`, compartilhado por login e cadastro).
- Listagens paginadas: a API devolve `{ data, meta: { currentPage, lastPage, perPage, total } }` e recebe
  `page`, `perPage`, `search`, `sort` e `order`. Página, filtros e ordenação ficam na URL (nuqs).
- Imports usam o alias `@/` (= `src/`); só a mesma pasta usa `./`.
