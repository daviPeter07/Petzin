# CLAUDE.md

Este arquivo orienta o Claude Code (claude.ai/code) ao trabalhar com o código deste repositório.

## Visão geral

PetzIn é um sistema web de hospedagem de pets: tutores, pets, histórico médico, 15 canis e reservas sem overbooking.

```
api/                 NestJS 11 + Prisma 6 + PostgreSQL 17 (CommonJS, Jest, ESLint)
web/                 Next.js 16 + shadcn/ui + Tailwind 4 + TanStack Query + RHF/Zod + nuqs (pnpm, Vitest)
docs/                requisitos.md · analise-e-modelagem.md · arquitetura.md
docker-compose.yml   inclui os composes de api/ e web/
```

## Comandos

Na raiz, `docker compose up --build` sobe o sistema inteiro.

Dentro de `api/`:

```bash
docker compose up -d db minio
docker compose up --build
cp .env.example .env
npm run start:dev
npm run prisma:migrate -- --name <nome>
npm run prisma:generate
npm run prisma:seed            # dados de exemplo; -- --reset apaga e recria
npm test
npm run test:e2e
npm run lint
npm run typecheck
```

- `npm test` roda os testes de unidade; `npm run test:e2e` precisa do PostgreSQL e do MinIO no ar (`docker compose up -d db minio`).
- API em `http://localhost:3333/api/v1`, Swagger em `http://localhost:3333/api/docs`.

Dentro de `web/`:

```bash
cp .env.example .env.local
pnpm install
pnpm dev
pnpm test
pnpm lint
pnpm typecheck
```

## Arquitetura da API

```
api/src/
├── config/        app.config, env.validation (Joi), swagger.config
├── prisma/        PrismaModule global e PrismaService
├── storage/       StorageModule global: fotos no MinIO (S3) via AWS SDK v3
├── common/        exceptions · filters · pipes · decorators · dto · test
├── utils/         constants · functions · helpers
└── modules/v1/    um módulo por domínio
```

- `controller → service`, com o Prisma usado direto no service. Não há camada de repository.
- Regras extensas (criar e cancelar reserva) ficam em `use-cases/` dentro do módulo; regras puras (período, grupo de pets) em `reservation.rules.ts`, testadas sem banco. Criar reserva roda numa transação com `pg_advisory_xact_lock` (`SCHEDULE_LOCK_KEY`) e `lock_timeout`; o status mostrado (`CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`) é calculado no fuso do hotel a partir do status gravado e das datas.
- Os e2e limpam o banco com `common/test/helpers/clean-database.ts` (ordem das FKs; canis e diárias ficam).
- Uma nova versão da API vai em `modules/v2/`.
- Guard JWT global: toda rota é privada, exceto as marcadas com `@Public()`.
- `AppValidationPipe` e `HttpExceptionFilter` são globais; toda resposta de erro tem `{ statusCode, code, message, details?, errors?, path, timestamp }`.
- Testes ficam no módulo: `test/unit/*.spec.ts` e `test/e2e/*.e2e-spec.ts`. Os e2e usam `common/test/helpers/create-test-app.ts`, rodam em série e cada suíte limpa as tabelas que usa, num banco só deles (`petzin_test`, ou `DATABASE_URL_TEST`), criado e migrado por `common/test/e2e/global-setup.ts`; o banco de desenvolvimento nunca é tocado.

## Arquitetura do front

- O navegador só fala com o próprio Next. `app/api/auth/*` grava os tokens em cookies `httpOnly`; `app/api/[...path]` repassa as demais chamadas para a API com o Bearer e renova a sessão em caso de 401.
- `proxy.ts` redireciona quem não tem sessão para `/login?next=`.
- Cada tela fica na pasta da própria rota em `app/`: `page.tsx` (e `[id]/page.tsx`), `components/`, `utils/{constants,functions,schemas,types}.ts`, `test/unit/`. Só `page.tsx`/`layout.tsx`/`route.ts` viram rota. O que mais de uma rota do grupo usa sobe um nível (ex.: `app/(auth)/utils/`).
- Chamadas à API: `services/<módulo>.ts` (classe que estende `ApiService` de `lib/apiService.ts`, ou objeto para rotas fora do CRUD) → `lib/apiClient.ts` → `/api` do Next. Tipos das entidades em `schemas/<entidade>.ts`; tipos de resposta e `ApiError` em `schemas/base.ts`.
- `hooks/use-<módulo>.ts`: query key do módulo e mutations que a invalidam. Queries específicas de uma tela ficam no `utils/functions.ts` da rota.
- Paginação: a API devolve `{ data, meta: { currentPage, lastPage, perPage, total } }` e recebe `page`, `perPage`, `search`, `sort`, `order`; o estado da listagem fica na URL com nuqs.
- Telas não chamam `fetch` direto.
- Toda tela tem skeleton antes de carregar, e ele mora no `loading.tsx` da rota (o Next já o usa como fronteira de Suspense, então a `page.tsx` não leva `<Suspense>`). `app/(app)/loading.tsx` é o padrão do grupo logado e vale para qualquer rota nova; tela com formato próprio ganha um `loading.tsx` na própria pasta (o painel fica em `app/(app)/(dashboard)/`, que não muda a URL). O mesmo skeleton serve enquanto a query está pendente. Login e cadastro ficam sem skeleton: não buscam dados, e o `?next=` é lido no envio do formulário, não no render. Blocos prontos em `components/skeleton/page-skeletons.tsx`.
- Ação principal da tela ("Novo tutor"): prop `primaryAction` do `ServerTable`, botão à esquerda logo acima da tabela no desktop e `+` flutuante no celular; abre o modal pela URL (`?action=create`). Atalho de todos os cadastros: `components/layout/quick-create.tsx` com a lista em `constants/quick-create.ts` (`QuickCreateButton` no cabeçalho do app; `QuickCreateFab` no Painel, que não tem ação própria).
- Listagens: `components/table/server-table.tsx` (`<ServerTable />`): colunas com ordenação e filtro no cabeçalho, linhas zebradas, ações ver/editar/excluir (`table-actions.tsx`), cards e folha de filtros no celular, paginação no fim. Estado na URL com `hooks/use-table-state.ts`. KPIs acima da tabela com `components/summary-cards.tsx`; KPI com `href` vira filtro (`components/kpi-filter-card.tsx`: cresce e muda de cor no hover, contorno quando o filtro está aplicado, clicar de novo limpa). Painel, Reservas, Tutores, Pets e Canis usam.
- Ver leva para `[id]/page.tsx` (com `loading.tsx` usando `DetailsSkeleton`), montada com `components/details/details-page.tsx` (`DetailsBackLink`, `DetailsHeader` com o título "Detalhes de …", `DetailsSection`/`DetailsField`, `DetailsCard`, `DetailsNotFound`) e `status-chip.tsx`. Excluir sempre passa por `components/table/delete-confirm-dialog.tsx`, que mostra o erro da API no próprio diálogo.
- Criar e editar: `components/create-edit-modal/create-edit-modal.tsx` é a moldura (título, campos, erro da API, Cancelar/Criar); cada tela monta o seu `<entidade>-form-modal.tsx` com RHF + Zod dentro dela. Campos prontos em `components/form/` (`TextField`, `SelectField`, `PhoneField`, `TextareaField`, `MoneyField`); campo obrigatório leva `required` (asterisco vermelho, `RequiredMark`). Select com busca e atalho de cadastro: `components/input-search-complete/` (`InputSearchComplete`, o + ao lado do label abre o modal de criação e já preenche o campo). Formulário em etapas: prop `steps` do `CreateEditModal` + `components/stepper/stepper.tsx`. Usados por mais de uma rota ficam em `app/(app)/components/`: `OwnerFormModal` (tutor novo em 2 etapas: tutor e depois os pets dele, até 10), `OwnerSelectField`, `SpeciesSelectField`, `SpeciesFormModal`.
- Tutores, pets, histórico médico e reservas: `services/owners.ts`, `services/pets.ts`, `services/health-records.ts`, `services/reservations.ts`; query keys e mutations em `hooks/use-owners.ts`, `hooks/use-pets.ts` e `hooks/use-reservations.ts`; `components/stays-card.tsx` lista as hospedagens de um tutor ou pet; as queries de cada tela ficam no `utils/functions.ts` da rota (`useOwnersPage`, `usePet`…), com `toListParams` (`utils/table.ts`) levando o estado da URL para a API.
- Listagem na API: `PaginationQueryDto` (`common/dto/pagination-query.dto.ts`) + `pageArgs`/`toPaginated` (`utils/functions/paginate.function.ts`); `sort` é declarado no DTO de cada módulo. Datas de calendário com `@IsCalendarDate()` e `utils/functions/calendar-date.function.ts`. Exclusão responde `204`.
- Navegação em `constants/navigation.ts` (telas, grupos, atalhos Alt+N). No desktop, sidebar (`components/layout/app-sidebar.tsx`); no celular não há sidebar, e sim o dock inferior (`components/layout/mobile-tab-bar/`), com o Painel no meio e o menu Mais com todas as telas. Tela nova entra só na lista.
- Cadastro concluído dá um toast de sucesso (sonner, canto inferior direito), disparado no `onSuccess` da mutation em `hooks/use-<módulo>.ts`; erros continuam no próprio formulário ou diálogo.
- Telefone de tutor aparece com `components/whatsapp/whatsapp-phone.tsx` (logo do WhatsApp e link `wa.me`).
- Funções globais do front: `lib/format.ts` (`formatDateBR`, `formatDateTimeBR`, `formatCurrencyBR`), `lib/app-timezone.ts` (`todayInAppTimeZone`), `utils/form-fields.ts` (máscaras de telefone e dinheiro; `parseCurrencyInput` devolve string decimal), `utils/phone.ts`, `utils/search-text.ts`, `utils/validation.ts` + `constants/validation-messages.ts` (mensagens dos schemas Zod), `hooks/use-url-action.ts` (`?action=` abre modal).
- Filtros de listagem são globais e ficam na URL: `components/filters/period-filter.tsx` (`<PeriodFilter />`, `?period=`) com `constants/period.ts`, `hooks/use-period.ts` e `utils/period.ts`. Toda tabela ou tela que filtra por período usa esse componente, sem recriar o seletor.
- Tema claro/escuro com `next-themes` (classe `.dark`, padrão do sistema), botão em `components/layout/theme-toggle.tsx`. Paleta: verde (`primary`) para ações e ativo, âmbar (`tertiary`) como cor de apoio (KPIs alternados, gráficos, chips de hospedado/ocupado), lima (`highlight`) só em destaque pontual; neutros do escuro sem tom verde.
- Código só de servidor fica em `server/` com `import 'server-only'`.
- Cache Components está ligado: componentes que leem a URL (nuqs, `useSearchParams`) precisam de `<Suspense>`, e nada de `Math.random()`/`Date.now()` no render.
- Next 16 tem mudanças incompatíveis com versões anteriores; a documentação da versão instalada está em `web/node_modules/next/dist/docs/`.

## Convenções

- Comentários só para o que o código não mostra (regra de negócio não trivial, workaround, motivo de uma escolha).
- Sem arquivos `index.ts`; importar direto do arquivo.
- Imports fora da própria pasta usam o alias `@/` (= `src/` de cada app); na mesma pasta, `./`.
- Código em inglês; mensagens ao usuário e documentação em português.
- Erros de negócio: `ResourceNotFoundException` (404), `StateConflictException` (409), `BusinessRuleException` (422), com `code` estável em MAIÚSCULAS. Códigos genéricos ficam em `utils/constants/error-codes.constants.ts`.
- Erros de dado nunca viram 500: novos códigos do Prisma ou do PostgreSQL (ex.: `23P01` de `EXCLUDE`) são mapeados em `common/filters/http-exception.filter.ts`.
- Arquivos (fotos dos pets) passam pela API: `FileInterceptor` + `sharp` (formato lido do próprio arquivo, 800×800 WebP) e `StorageService` grava no MinIO com uma chave nova por envio. O bucket é de leitura pública; a resposta traz `photoUrl`, nunca a chave. A imagem é a `cgr.dev/chainguard/minio` (o MinIO não publica mais imagem oficial).
- `EXCLUDE`, `CHECK` e triggers vão em migrations SQL escritas à mão (`prisma migrate dev --create-only`).
- Datas de calendário trafegam como `AAAA-MM-DD`, sem horário; "hoje" é calculado no fuso `HOTEL_TIMEZONE` (`America/Manaus`).
- Dinheiro em `NUMERIC` no banco, string decimal na API e cálculos em centavos inteiros.
- `@nestjs/config@4`, `@nestjs/jwt@11` e `@nestjs/passport@11`: as versões 12 são ESM-only e quebram o Jest.

## Regras de negócio

- 15 canis fixos e a diária inicial (R$ 70,00), criados pela migration `reservations`. Canil pode ser desativado (tela Canis), exceto com reserva em andamento ou futura; a desativação pega a mesma trava da agenda que a criação de reserva.
- Painel: `GET /dashboard?period=` calcula tudo no fuso do hotel a partir das estadias que começaram no período (canceladas fora); no front, `DashboardContent` só mostra e `DashboardView` busca. Mutations de reservas, canis e diária invalidam `dashboardQueryKey`.
- Nova diária é uma linha nova em `daily_rates` (tela Configurações); a atual é a mais recente e reservas já feitas mantêm a que copiaram.
- Espécies ficam na tabela `species` (Cachorro, Gato e Outro vêm da migration; a recepção cadastra outras). Só espécie com `can_share_kennel` (Cachorro) divide canil.
- Uma reserva ocupa 1 canil com 1 ou 2 pets; 2 só se forem cachorros do mesmo tutor.
- Trocar a espécie de um pet para uma que não divide canil é recusado (`422 PET_SHARES_KENNEL`) enquanto ele divide canil numa reserva confirmada que ainda não terminou; trigger em `pets` repete a regra no banco. Reservas já encerradas não bloqueiam.
- "Hoje" no front vem de `GET /calendar/today` (`useHotelToday`, `fetchHotelToday` em `hooks/use-calendar.ts`), não de um fuso fixo; `lib/app-timezone.ts` só formata instantes.
- Diária por canil e por noite, intervalo `[entrada, saída)`; a diária vigente é copiada para a reserva.
- Hotel lotado e pet em reservas sobrepostas são recusados na aplicação (transação + `pg_advisory_xact_lock` + `lock_timeout`) e no banco (`EXCLUDE`).
- Entrada no passado é recusada; no máximo 90 diárias; entrada até 1 ano à frente.
- Cancelamento só antes da entrada; reserva nunca é apagada.
- Usuário único, sem papéis: quem se cadastra é administrador.
