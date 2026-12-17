# Code Map — volum-admin

The table of contents of `volum-admin`: where each layer, module, configuration file, and invariant lives in this independent admin UI template built on locally owned shadcn/ui (Radix) primitives.
Page URLs, section breakdowns, dialog inventories, and shared surface consumers are **not** duplicated here — [DEVELOPMENT-MAP.xml](DEVELOPMENT-MAP.xml) is the sole canonical route/section dictionary for all 95 mapped leaf routes (`python3 docs/development-map.py --find <query>` and `--check`). Development plans and execution history live in [PRD.md](PRD.md) and [TASKS.md](TASKS.md).

- **Find before scanning:** run `codemap --find <terms>` locally (optional `dotfiles` CLI, not required in CI) to rank entries below, or search routes with `python3 docs/development-map.py --find <query>`.
- **Keep it current:** after changes, run `codemap --changed <base>` and `codemap --check --expect-profile project` locally (`codemap` refreshes the inventory block below); keep [DEVELOPMENT-MAP.xml](DEVELOPMENT-MAP.xml) synced in the same change as any route edit.
- **Entry shape:** list items link each repository path followed by a colon, its purpose, and the invariant that holds there (`- <link>: purpose and invariant`), with zero unlinked covered members or broken paths.

<!-- codemap:coverage
*
design/*
docs/*
src/*
src/components/*
src/config/*
src/context/*
src/features/*
src/hooks/*
src/lib/*
src/stores/*
src/styles/*
!**/.*
!**/*.md
!**/*.lock
!**/*.test.*
!**/pnpm-lock.yaml
!**/package-lock.json
-->

<!-- codemap:inventory:start (rendered by codemap; do not edit) -->

| Coverage pattern | Members |
|---|---|
| `*` | 17 |
| `design/*` | 1 |
| `docs/*` | 3 |
| `src/*` | 15 |
| `src/components/*` | 21 |
| `src/config/*` | 3 |
| `src/context/*` | 5 |
| `src/features/*` | 32 |
| `src/hooks/*` | 3 |
| `src/lib/*` | 6 |
| `src/stores/*` | 1 |
| `src/styles/*` | 2 |

<!-- codemap:inventory:end -->

## Quick find

- [src/config/modules.ts](src/config/modules.ts): Where to toggle any of the 44 template domains on or off for plug-and-play pruning (`DEFAULT_ENABLED_MODULES`, `isModuleEnabled`).
- [DEVELOPMENT-MAP.xml](DEVELOPMENT-MAP.xml), [docs/development-map.py](docs/development-map.py): How to trace a route URL, shared `<surface>`, or component owner across all 95 leaf routes without running the app (`--find`, `--check`).
- [src/routes](src/routes), [src/routeTree.gen.ts](src/routeTree.gen.ts): Where TanStack Router file-based routes and search schemas live; edit `src/routes/**` and never edit `src/routeTree.gen.ts` by hand.
- [src/styles/theme.css](src/styles/theme.css), [src/config/theme-presets.ts](src/config/theme-presets.ts), [src/config/fonts.ts](src/config/fonts.ts): Semantic Light/Dark OKLCH tokens, 18 theme/chart color presets, 9 body fonts, and 7 display fonts.
- [src/components/config-drawer.tsx](src/components/config-drawer.tsx), [src/context/theme-provider.tsx](src/context/theme-provider.tsx): Runtime customizer drawer and cookie-backed theme/font/layout/direction providers.
- [src/components/layout](src/components/layout): App shell (`AppSidebar`, `AppHeader`, `WorkspaceSwitcher`, `NavGroup`, `NavUser`, `data/sidebar-data.ts`) filtering navigation dynamically via `isModuleEnabled`.
- [src/stores/auth-store.ts](src/stores/auth-store.ts), [src/components/layout/authenticated-layout.tsx](src/components/layout/authenticated-layout.tsx): Demo client auth state and `_authenticated` shell only — not real server authentication, authorization, or tenant isolation.
- [src/components/data-table/pagination.tsx](src/components/data-table/pagination.tsx), [src/hooks/use-table-url-state.ts](src/hooks/use-table-url-state.ts): Shared TanStack Table v8 pagination (preserves custom initial page sizes, clamps empty totals) and URL search/page state sync.
- [src/components/dashboard](src/components/dashboard), [src/components/data-state.tsx](src/components/data-state.tsx): Reusable `PageHeader`, `KpiCard`, `ChartCard`, `BarList`, `DateRangePicker`, `StatusBadge`, and `DataState` (`loading`/`empty`/`filtered-empty`/`error`/`forbidden`).
- [src/lib/csv.ts](src/lib/csv.ts): Shared RFC-safe CSV export helper guarding formula/spreadsheet injection prefixes.
- [src/lib/dummy-image.ts](src/lib/dummy-image.ts), [public](public): Deterministic `getPhotoAvatar` resolver across 25 local placeholder portraits (`pravatar.cc` origin) and 30 AI-generated demo photos; replace all demo media before production.
- [vite.config.ts](vite.config.ts), [package.json](package.json), [docs/check-route-matrix.mjs](docs/check-route-matrix.mjs): Local lint, `knip`, Prettier, Vite 8 build, Vitest Playwright browser test runner, and 160-check built route matrix.
- [docs/TEMPLATE-USAGE.md](docs/TEMPLATE-USAGE.md): New-project bootstrap checklist, stack selection matrix (hybrid Astro + Vite vs standalone SPA vs Next.js porting), and Astro/Next.js migration boundaries.

## System and development

- [README.md](README.md): Template overview, highlights, local scripts, theme maintenance rules, placeholder media attribution, and license notice.
- [AGENTS.md](AGENTS.md): Repository agent contract, change rules, accessibility/theme invariants, and verification rules.
- [PRD.md](PRD.md): Scope, clean-room boundaries, non-goals, and phased module overview for `volum-admin`.
- [TASKS.md](TASKS.md): Execution record for completed phases `T-101`–`T-804`.
- [docs/TEMPLATE-USAGE.md](docs/TEMPLATE-USAGE.md): Stack selection decision matrix, Astro/Next.js porting guide, new-project bootstrap checklist, and regression records.
- [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md): Upstream attribution and MIT License notice retained verbatim from `satnaing/shadcn-admin` baseline `e16c87f213a5ba5e45964e9b67c792105ec74d26`.
- [CHANGELOG.md](CHANGELOG.md): Upstream release history through `v2.2.1` kept for provenance.
- [DEVELOPMENT-MAP.xml](DEVELOPMENT-MAP.xml): Canonical page/section/field/dialog dictionary covering all 95 leaf routes, 6 layouts, and shared surfaces.
- [docs](docs): Template adoption guides, route dictionary tooling, and built-app Playwright verification scripts.
- [docs/development-map.py](docs/development-map.py): Stdlib Python 3.9+ validator (`--check`) and reverse-lookup tool (`--find`) for `DEVELOPMENT-MAP.xml`.
- [docs/test-development-map.py](docs/test-development-map.py): `unittest` regression suite verifying map classification, lookups, and disposable drift detection.
- [docs/check-route-matrix.mjs](docs/check-route-matrix.mjs): Playwright script checking 8 sampled `dist/` routes across 5 viewports (`390`–`1536px`), light/dark themes, and LTR/RTL (`160` checks).
- [design](design): UI geometry and surface calibration baselines.
- [design/admin-contract.json](design/admin-contract.json): Measured typography, header/sidebar dimensions, and surface radii contract.

## Entry points and shell

- [index.html](index.html): Document shell, adaptive light/dark favicons, Google Fonts stylesheet for runtime font switching, and `#root` mount point.
- [src](src): Frontend application source tree (`@/` path alias).
- [src/main.tsx](src/main.tsx): Client bootstrap mounting React Query, font/theme/direction providers, Clerk optional wrapper (`VITE_CLERK_PUBLISHABLE_KEY`), and TanStack Router.
- [src/routes](src/routes): TanStack Router file-based routes (`_authenticated`, `(auth)`, `(errors)`, `(legal)`, `clerk`, `__root.tsx`); keep routes thin and delegate UI to `src/features/*`.
- [src/routeTree.gen.ts](src/routeTree.gen.ts): Auto-generated TanStack Router manifest tracked in Git; never edit manually.
- [src/assets](src/assets): Local `Logo` mark, inline brand SVG icons, custom layout selector icons, and optional Clerk emblem components.
- [src/styles](src/styles): Global Tailwind v4 stylesheet and semantic OKLCH design tokens.
- [src/styles/index.css](src/styles/index.css): Tailwind v4 entry CSS, custom container/scrollbar/typography utilities, and animation imports.
- [src/styles/theme.css](src/styles/theme.css): Default light/dark OKLCH semantic tokens, sidebar/chart tokens, and `@theme inline` font/radius mappings.
- [public](public): Static assets including adaptive SVG/PNG favicons, 25 local avatar JPEGs (`pravatar.cc` origin), and 30 AI-generated demo photos (`academy/`, `notes/`, `pos/`, `products/`, `real-estate/`, `social/`); replace placeholder media before production.

## Configuration, context, and client state

- [src/config](src/config): Central module feature flags, font catalogs, and theme preset definitions.
- [src/config/modules.ts](src/config/modules.ts): Plug-and-play `ModuleId` union (`44` modules) and `isModuleEnabled` gate consumed by sidebar and search navigation.
- [src/config/theme-presets.ts](src/config/theme-presets.ts): 18 runtime OKLCH color presets paired with matched Recharts series palettes.
- [src/config/fonts.ts](src/config/fonts.ts): 9 body fonts and 7 display font families with readable labels matching `index.html`.
- [src/context](src/context): React context providers persisting UI preferences cleanly in cookies/DOM attributes.
- [src/context/theme-provider.tsx](src/context/theme-provider.tsx): Resolves Light/Dark/System theme plus color presets, radii, and scales (`vite-ui-theme`).
- [src/context/font-provider.tsx](src/context/font-provider.tsx): Applies selected body and display font families to CSS variables and root attributes.
- [src/context/direction-provider.tsx](src/context/direction-provider.tsx): Syncs Radix DirectionProvider and `html[dir]` across LTR and RTL modes.
- [src/context/layout-provider.tsx](src/context/layout-provider.tsx): Persists sidebar variant/collapsible state and compact/full content layout preference.
- [src/context/search-provider.tsx](src/context/search-provider.tsx): Global `⌘K`/`Ctrl+K` search dialog state wrapping top-level navigation.
- [src/stores](src/stores): Client-side Zustand stores for demo session state.
- [src/stores/auth-store.ts](src/stores/auth-store.ts): Demo-only auth token/user cookie store; never represent as real session security or authorization.

## Shared components, hooks, and utilities

- [src/components](src/components): Cross-domain shared layout, dashboard, table, settings, overlay, and primitive components.
- [src/components/ui](src/components/ui): Locally owned shadcn/Radix UI primitives (`button`, `card`, `dialog`, `sheet`, `sidebar`, `table`, etc.) carrying RTL/custom patches documented in `README.md`.
- [src/components/layout](src/components/layout): Persistent shell (`AppSidebar`, `AppHeader`, `AuthenticatedLayout`, `WorkspaceSwitcher`, `NavGroup`, `NavUser`, `Main`, `Header`, `data/sidebar-data.ts`).
- [src/components/dashboard](src/components/dashboard): Shared KPI cards, chart card containers, horizontal bar lists, status badges, page headers, and date-range picker presets.
- [src/components/data-table](src/components/data-table): Reusable TanStack Table v8 pagination, sortable column headers, faceted filters, toolbar, bulk actions, and column visibility controls.
- [src/components/settings](src/components/settings): Horizontal row and dirty-aware footer `SettingsCard` / `SettingsRow` primitives.
- [src/components/command-menu.tsx](src/components/command-menu.tsx): Global `⌘K` command palette jumping across enabled navigation routes and switching themes.
- [src/components/config-drawer.tsx](src/components/config-drawer.tsx): Interactive Theme Customizer drawer controlling presets, chart colors, fonts, radius, scale, layout, direction, and reset.
- [src/components/confirm-dialog.tsx](src/components/confirm-dialog.tsx): Reusable destructive/non-destructive AlertDialog confirmation modal with pending state.
- [src/components/data-state.tsx](src/components/data-state.tsx): Standardized `loading`, `empty`, `filtered-empty`, `error`, and `forbidden` state container.
- [src/components/date-picker.tsx](src/components/date-picker.tsx): Popover single-date calendar picker using `date-fns` and `react-day-picker`.
- [src/components/learn-more.tsx](src/components/learn-more.tsx): Accessible contextual help popover trigger for inline field/card explanations.
- [src/components/long-text.tsx](src/components/long-text.tsx): Overflow-truncating text wrapper revealing full content inside a tooltip/popover when clipped.
- [src/components/navigation-progress.tsx](src/components/navigation-progress.tsx): Top loading bar wired to TanStack Router navigation transitions.
- [src/components/notifications-dropdown.tsx](src/components/notifications-dropdown.tsx): Header bell popover with unread counters, quick Accept/Decline demo actions, and center link.
- [src/components/password-input.tsx](src/components/password-input.tsx): Accessible show/hide password input extending standard `Input`.
- [src/components/profile-dropdown.tsx](src/components/profile-dropdown.tsx): Header avatar dropdown with quick Dark Mode switch, settings navigation, and sign-out trigger.
- [src/components/search.tsx](src/components/search.tsx): Header/sidebar `Search... ⌘K` trigger button opening `CommandMenu`.
- [src/components/select-dropdown.tsx](src/components/select-dropdown.tsx): Form-ready Radix `Select` wrapper supporting pending placeholder states.
- [src/components/sign-out-dialog.tsx](src/components/sign-out-dialog.tsx): Confirmation dialog clearing demo auth store state and redirecting to sign-in.
- [src/components/skip-to-main.tsx](src/components/skip-to-main.tsx): Visually hidden skip-navigation link jumping focus to `#content`.
- [src/components/theme-switch.tsx](src/components/theme-switch.tsx): Compact Light/Dark/System header switcher dropdown.
- [src/hooks](src/hooks): Reusable React hooks for dialogs, viewport breakpoints, and URL table synchronization.
- [src/hooks/use-dialog-state.tsx](src/hooks/use-dialog-state.tsx): Toggleable typed dialog mode hook (`null | T`) avoiding overlapping modals.
- [src/hooks/use-mobile.tsx](src/hooks/use-mobile.tsx): Responsive `matchMedia` hook tracking `< 768px` mobile breakpoint.
- [src/hooks/use-table-url-state.ts](src/hooks/use-table-url-state.ts): Syncs TanStack Table pagination, global search, and column filters with router search params.
- [src/lib](src/lib): Framework-agnostic pure helpers, formatting, and dev error handling.
- [src/lib/cookies.ts](src/lib/cookies.ts): Client-side get/set/remove cookie helpers for UI theme/layout preferences.
- [src/lib/csv.ts](src/lib/csv.ts): Formula-injection-safe CSV cell escaping and client download trigger.
- [src/lib/dummy-image.ts](src/lib/dummy-image.ts): Local placeholder portrait resolver (`getPhotoAvatar`) and SVG studio artwork generators for demo cards.
- [src/lib/handle-server-error.ts](src/lib/handle-server-error.ts): HTTP error status/title extractor displaying `sonner` error toasts (logs only when `import.meta.env.DEV`).
- [src/lib/show-submitted-data.tsx](src/lib/show-submitted-data.tsx): Demo toast formatter inspecting validated form payloads during UI prototyping.
- [src/lib/utils.ts](src/lib/utils.ts): `cn()` class merger (`clsx` + `tailwind-merge`), `sleep()`, and pagination window calculation helper.

## Features and modules

All feature routes and shared-surface ownership are mapped in [DEVELOPMENT-MAP.xml](DEVELOPMENT-MAP.xml) (`python3 docs/development-map.py --find <term>`).

- [src/features](src/features): Self-contained domain modules (`data`, local views/dialogs, colocated `*.test.tsx`) gated by `src/config/modules.ts`.
- [src/features/academy](src/features/academy): Academy/School overview dashboard, course catalog, and course detail views.
- [src/features/affiliate](src/features/affiliate): Affiliate program suite (overview, campaigns, tracking links, conversions, payouts).
- [src/features/ai-apps](src/features/ai-apps): Demo AI Chat V1 & V2 (progressive chunk timer simulation, stop/retry, thread isolation), AI Image Generator, and Text to Speech studio.
- [src/features/api-keys](src/features/api-keys): API key management table, quota summary, and create/revoke/regenerate dialogs.
- [src/features/apps](src/features/apps): App integrations directory with category filtering and local connect/disconnect state toggles.
- [src/features/auth](src/features/auth): Demo sign-in (single & split `dashboard-{light,dark}.png` preview), sign-up, OTP, and forgot-password views (`auth-layout.tsx`).
- [src/features/chats](src/features/chats): Multi-thread team messaging interface with search filtering and local composer state.
- [src/features/crypto](src/features/crypto): Crypto portfolio overview, balance converter, wallets, and recent activity modals.
- [src/features/dashboard](src/features/dashboard): Classic Dashboard (`/`) Overview & Analytics tabs, interactive bento cards, latest payments table, and CSV export.
- [src/features/ecommerce](src/features/ecommerce): E-commerce overview dashboard plus Products (`list`, `detail`, `create`) and Orders (`list`, `detail`) workflows.
- [src/features/empty-states](src/features/empty-states): Four reusable empty-state page variants (`/pages/empty-states/01`–`04`).
- [src/features/errors](src/features/errors): Error screen templates (`401`, `403`, `404`, `500`, `503`) with history/home recovery actions.
- [src/features/file-manager](src/features/file-manager): File Manager storage overview dashboard and interactive File Explorer table/inspector.
- [src/features/help-center](src/features/help-center): Searchable template help guide with category filters and keyboard shortcut reference.
- [src/features/hotel](src/features/hotel): Hotel management dashboard and responsive reservations/bookings grid.
- [src/features/legal](src/features/legal): Terms of Service and Privacy Policy UI reference documents; replace copy with counsel-approved terms before launch.
- [src/features/logistics](src/features/logistics): Logistics overview, fleet status, shipments tracking table, delivery appointments, and SVG live route map.
- [src/features/notifications](src/features/notifications): Filterable Notifications Center supporting All/Unread tabs and inline actions.
- [src/features/onboarding](src/features/onboarding): Multi-step workspace onboarding flow wizard with step validation.
- [src/features/operations](src/features/operations): Sales, CRM, People & HR, and Finance operational dashboards.
- [src/features/payment](src/features/payment): Payment balances dashboard, FX converter widget, and filterable transactions ledger.
- [src/features/pos](src/features/pos): Point of Sale order menu terminal and restaurant table floor management views.
- [src/features/pricing](src/features/pricing): Local demo UI pricing patterns (column, comparison table, single-tier cards); zero external checkout or commercial template links.
- [src/features/productivity](src/features/productivity): Kanban board, Notes editor, Mail client, Event Calendar, Todo List, Social Media feed, and Workflow Automation Studio.
- [src/features/profiles](src/features/profiles): Member profile V1 and social/activity user profile V2 reference pages.
- [src/features/project-management](src/features/project-management): Project management overview, project catalog, project detail, and reports tables.
- [src/features/real-estate](src/features/real-estate): Real estate overview, filter catalog, properties table, and property detail views.
- [src/features/settings](src/features/settings): Multi-tab settings workspace (Profile, Account, Billing, Appearance, Notifications, Display) built with `SettingsCard`.
- [src/features/tasks](src/features/tasks): Filterable tasks table with mutate drawer, CSV import, and multi-delete confirmation.
- [src/features/users](src/features/users): Demo users table reused by `/users` and optional Clerk `/clerk/user-management` route (`users-action-dialog`, invite/delete dialogs).
- [src/features/verticals](src/features/verticals): Website Analytics, AI Analytics, and Hospital Management dashboards.
- [src/features/widgets](src/features/widgets): Ready-made Analytics, E-commerce, and Fitness widget gallery pages.

## Configuration and build

- [package.json](package.json): Package metadata (`pnpm@12.15.0`), lint/knip/prettier/build/Vitest browser scripts, and declared dependencies.
- [pnpm-workspace.yaml](pnpm-workspace.yaml): Explicit `allowBuilds` lifecycle-script allowlist required by pnpm 12+.
- [vite.config.ts](vite.config.ts): Vite 8, TanStack Router `autoCodeSplitting`, React, Tailwind v4, `.ts.net`/`localhost` allowed hosts, and Vitest Playwright browser configuration.
- [components.json](components.json): Official public shadcn/ui CLI configuration (`new-york` style, `slate` baseColor, `lucide` icons, `@/` aliases; zero external commercial registries).
- [tsconfig.json](tsconfig.json): Root project references TypeScript configuration (`tsconfig.app.json`, `tsconfig.node.json`).
- [tsconfig.app.json](tsconfig.app.json): Strict browser/React TypeScript settings and `@/*` path mapping.
- [tsconfig.node.json](tsconfig.node.json): Strict Node TypeScript settings for `vite.config.ts`.
- [src/tanstack-table.d.ts](src/tanstack-table.d.ts): TanStack Table v8 module augmentation typing custom column `meta` fields.
- [src/vite-env.d.ts](src/vite-env.d.ts): Vite ambient client type references (`import.meta.env`).
- [eslint.config.js](eslint.config.js): Flat ESLint config enforcing React hooks, refresh, TanStack Query rules, and zero `no-console` outside guarded dev logs.
- [knip.config.ts](knip.config.ts): Dead-code/unused-dependency configuration ignoring only `src/components/ui/**`, `docs/check-route-matrix.mjs`, and `src/tanstack-table.d.ts`.
- [cz.yaml](cz.yaml): Commitizen conventional-commit configuration.
- [netlify.toml](netlify.toml): Static SPA history fallback rewrite (`/* -> /index.html`).

## Tests

- [src/test-utils](src/test-utils): Shared browser test helpers for cookies and TanStack Table harness setup; colocated `*.test.ts(x)` suites are excluded from `codemap:coverage` (`!**/*.test.*`) and run headless via Playwright Chromium (`pnpm test`).
