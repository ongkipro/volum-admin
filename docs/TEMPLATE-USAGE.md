# Template Usage & Stack Adoption Guide

Decision guide and handoff notes for AI agents and engineers adopting `volum-admin` in future projects. Keep `README.md` for local operation and `DEVELOPMENT-MAP.xml` as the page/section dictionary; this file owns stack selection, porting boundaries, and project bootstrap guidance.

## Sampled regression evidence

On 2026-12-17 (merged into `main` at `9e18527`, base `5baad19`), `pnpm build`
and the following local checks passed. Run after installation from this
checkout; set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to the local Chrome binary.

```sh
pnpm test src/features/ecommerce/orders.test.tsx src/features/payment/payment.test.tsx \
  src/features/verticals/verticals.test.tsx src/features/operations/operations.test.tsx \
  src/features/ai-apps/ai-chat-v2.test.tsx src/features/ai-apps/ai-apps.test.tsx
pnpm build && node docs/check-route-matrix.mjs
```

All 48 Vitest browser test files (219 tests) passed, including the 6
targeted regression suites covering filter resets, custom page sizes,
`768px` `/dashboards/hr` overflow guard, focus return, stop, retry and
pending-thread isolation. The separate matrix sampled 8 routes (Orders,
Transactions, Properties, Sales, CRM, HR and both chat pages) at 390,
768, 1366, 1440 and 1536px in light and dark, LTR and RTL (160 checks).
It checks a visible landmark, theme class, document direction, width and
uncaught exceptions. Third-party resources are blocked. The other 87
routes (of 95), visual parity on unsampled screens and real writes are
not covered by this matrix.

The current chat demos keep their local chunk timers and `buildRichDemoReply`.
An isolated external SDK fixture models transport status and regeneration;
use it as a comparison, not a reason to replace the product transport or
install packages here.

### Scoped pagination regression record (T-803)

- **Revision & dirty scope:** Merged into `main` at `9e18527` (from base `5baad19`), modifying shared pagination (`src/components/data-table/pagination.tsx`), HR responsive grid (`src/features/operations/hr-dashboard.tsx`, `operations.test.tsx`), dialog focus return in orders/real-estate/payment suites, AI chat streaming in `src/features/ai-apps/*`, dictionary tooling (`docs/development-map.py`, `docs/test-development-map.py`, `DEVELOPMENT-MAP.xml`), route matrix (`docs/check-route-matrix.mjs`, `knip.config.ts`), and docs (`AGENTS.md`, `README.md`, `TASKS.md`, `docs/TEMPLATE-USAGE.md`).
- **Shared owner & direct consumers (`table-pagination`):** `src/components/data-table/pagination.tsx` preserves a non-standard `initialPageSize` across switches, clamps empty filtered page counts (`totalPages >= 1`), and guards the last-page action (`Math.max(0, rawPageCount - 1)`). `python3 docs/development-map.py --find table-pagination` traces 15 direct mapped page consumers.
- **Verified interactive pagination modules (4):**
  - `ecommerce-orders` (`/ecommerce/orders`, `src/features/ecommerce/orders-list.tsx`): page-2 filter reset, zero-match `"Page 1 of 0"` guard, and `Escape` focus return to `Create order` (`orders.test.tsx`).
  - `real-estate-list` (`/dashboards/real-estate/list`, `src/features/real-estate/real-estate-suite.tsx`): preserves custom `pageSize` `6` across switching to `10` and back, page-2 search reset, zero-match guard, and `Escape` focus return to `Add property` (`verticals.test.tsx`).
  - `payment-transactions` (`/dashboards/payment/transactions`, `src/features/payment/transactions.tsx`): row menu inspect modal `Escape` focus return to `Open menu for TXN-9017`, zero-match guard, and filter reset (`payment.test.tsx`).
  - `hr-dashboard` (`/dashboards/hr`, `src/features/operations/hr-dashboard.tsx`): switched contract/mix/devices row from `md:grid-cols-3` to `xl:grid-cols-3` with `flex-wrap`/`min-w-0`, fixing `153px` overflow at `768px` LTR/RTL, and verified custom `pageSize` `6` + zero-match clamp (`operations.test.tsx`).
- **Sampled vs untested `table-pagination` consumers (6 sampled / 9 untested):** The 160-check route matrix covers 6 of 15 consumers (`ecommerce-orders`, `payment-transactions`, `real-estate-list`, `sales-dashboard`, `crm-dashboard`, `hr-dashboard`). The remaining 9 direct consumer routes are **not tested** by this matrix: `affiliate-links` (`/dashboards/affiliate/links`), `affiliate-conversions` (`/dashboards/affiliate/conversions`), `pm-overview` (`/dashboards/project-management`), `pm-reports` (`/dashboards/project-management/reports`), `academy-overview` (`/dashboards/academy`), `hotel-overview` (`/dashboards/hotel`), `logistics-shipments` (`/dashboards/logistics/shipments`), `tasks` (`/tasks`), and `users` (`/users`, plus `clerk-users` at `/clerk/user-management` reusing `UsersTable`). Sampled UI and matrix checks do not mark all 95 template routes verified.
- **State boundary & commands:** All table filters, page size selections, and dialog edits are `demo` / browser-local UI state, distinct from persisted server writes. Verified with `pnpm format:check`, `pnpm lint`, `pnpm knip`, `pnpm build` (`2.41s`), `node docs/check-route-matrix.mjs` (`160 route checks` across `390/768/1366/1440/1536` light/dark LTR/RTL; `6/15` consumers), `pnpm test` (`48` test files, `219` tests passed), and headless Chromium visual checks on `/dashboards/hr` (`768x900` LTR/RTL light, `1440x900` light/dark), `/ecommerce/orders`, `/dashboards/real-estate/list`, `/apps/ai-chat`, and `/apps/ai-chat-v2` (`overflow: 0`, `pageErrors: []`).
- **Follow-up responsive sweep (`cf81e98`):** Fixed remaining mobile (`390px`) and tablet (`768px`) overflow across 5 modules (`affiliate/campaigns.tsx`, `dashboard/components/latest-payments-card.tsx`, `operations/finance-dashboard.tsx`, `hotel/hotel-suite.tsx`, `productivity/kanban.tsx`) plus `DateRangePicker` popover max-width/height, verified with `pnpm test` (48 files, 220 tests) and a 95-route Playwright sweep (195 checks: 95×2 LTR at `390x844`/`768x900` + 5 fixed routes RTL, 0 issues).

### AI chat demo streaming vs scripted AI SDK fixture (T-804)

| Aspect | `volum-admin` local demo (`ai-chat-v1`, `ai-chat-v2`) | `@shadcn/helpers/ai-sdk` scripted fixture |
| --- | --- | --- |
| **Runtime deps** | Zero new packages (uses React state + `window.setTimeout` + `buildRichDemoReply`) | Requires `@shadcn/helpers@0.3.0`, `ai >=7.0.0 <8`, `@ai-sdk/react@4.x` |
| **Transport & state** | Progressive 3-chunk timer reveal, synchronous duplicate-submit guards, per-thread `Map` tracking | `createChat().transport(...)` paired with `useChat({ messages, transport })` |
| **UI primitives** | Reuses local RTL-safe `src/components/ui/*` without overwriting | Registry items checked individually before copy; helper is an npm package, not a registry item |
| **Scope limit** | `demo` UI fixture; never substitute for real LLM provider, auth, or storage | Scripted client transport; never implies provider API, credentials, or persistence work |

- **Adoption decision:** Keep dependency-free local streaming for static template demos (`package.json` stays clean of `ai` / `@ai-sdk/react` / `@shadcn/helpers`). Projects that later add real AI SDK streaming must verify `ai >=7.0.0 <8` peer compatibility, isolate demo transports from production routes, keep credentials server-side, and never overwrite customized `src/components/ui/*`.
- **Verified controls:** `ai-apps.test.tsx` (`AiChatV1`) and `ai-chat-v2.test.tsx` (`AiChatV2`) verify keyboard `Enter` submit (with IME composition guard), duplicate-reply blocking while pending (`key='stop'` / `key='send'`), `Stop generating` mid-stream, `/error` alert + `Retry` recovery without duplicating user prompts, per-thread stream isolation when switching threads mid-reply, mobile drawer focus return to `Open chats`, plus `1440x900` light/dark and `390x844` mobile browser inspection (`overflow: 0`, `pageErrors: []`).

## Agent lookup

Use [the XML dictionary](../DEVELOPMENT-MAP.xml) for pages and sections,
[README structure](../README.md#structure) for package ownership, and
[TASKS](../TASKS.md) for pending work. Do not regenerate the router, change
branches, or install an indexer just to locate a component.

From the current worktree, record `git rev-parse HEAD` and `git status -sb`.
For example, to trace an order queue into its detail screen:

```sh
python3 docs/development-map.py --check
python3 docs/test-development-map.py
python3 docs/development-map.py --find table-pagination
python3 docs/development-map.py --find ecommerce-orders
python3 docs/development-map.py --find '/ecommerce/orders/$orderId'
rg -n -C 2 'id="ecommerce-(orders|order-detail)"' DEVELOPMENT-MAP.xml
rg -n 'DataTablePagination|orderId' src/features/ecommerce/orders-list.tsx src/components/data-table
```

The optional reader requires Python 3.9+ and no packages. `--check` classifies leaf routes (`95`), layout wrappers (`6`: `route.tsx` and `__root.tsx`), pathless route groups (`4`), and generated router files (`src/routeTree.gen.ts`) separately, checks `state` vocabulary and `<surface>` layout ownership, and accepts `--map <path>` to test disposable XML copies. `--find` accepts a shared `<surface id>` to trace direct consumers, treats URLs as literal patterns, and searches other terms as keywords. Use `rg` directly if Python is unavailable or the map needs repair. The check covers directory-based TSX leaf ownership and file references, not runtime URLs, behavior, or rendered appearance.

Follow `route` to the entry point, `source` to the edit owner and each
`uses ref` to its shared surface. Check the module registry, sidebar and
search consumers when changing availability. Read the closest tests. If
the XML and source disagree, use source and correct the affected XML entry
in the feature change. A missing keyword is not proof of a missing feature.

For discovery by job, start with `dashboard.latest-payments` for a short
drill-down, `payment-transactions` for reconciliation, `settings-profile`
for editing preferences, or `ecommerce-product-create` for a longer form.
These are lookup examples, not another route inventory.

For shared changes, hand off: revision and dirty scope, page/section ID,
owner and callers, demo/local/provider state, viewport/theme/direction,
action and observed result, command run, and anything not verified. Use
synthetic data. Link existing evidence; keep local captures out of Git.
Do not carry a passing result forward after the relevant source changes.

## 1. What this repository is

- **GitHub Template Repository:** `ongkipro/volum-admin` (public template, `main` branch).
- **Runtime stack:** Vite 8, React 19, TypeScript, Tailwind CSS v4, TanStack Router, TanStack Query, TanStack Table v8, React Hook Form + Zod, Zustand, Recharts, locally owned shadcn/Radix UI primitives, and optional Clerk routes.
- **Visual/geometry baseline:** Calibrated in [design/admin-contract.json](../design/admin-contract.json) (`16px` root, `14px` body/cell, `12px` floor, `24px` page title with `tracking-[-0.02em]`, `56px` compact header, `256px`/`48px` sidebar, `4/6/8/10px` surface radii, crisp borders, customizable via 18 OKLCH color presets).
- **Hard boundary:** This is a **UI pattern template with demo fixtures**, not a backend or security starter. `_authenticated` and `src/stores/auth-store.ts` do **not** provide server-side authentication, authorization, tenant isolation, or persistence.

## 2. Recommended stack decision matrix (new projects)

Choose the architecture from the product's actual shape instead of forcing one framework everywhere:

| Product shape | Recommended stack | How to use `volum-admin` |
|---|---|---|
| **Public SEO/storefront/content site + serious operational admin** (default for most new products) | **Hybrid Monorepo:** `apps/web` (**Astro**) + `apps/admin` (**Vite `volum-admin`**) + `apps/worker` (Cloudflare Worker / backend API) + `packages/shared` (Zod schemas & types) | Use `volum-admin` directly as `apps/admin` (zero router porting). Astro keeps public pages HTML-first; Vite keeps admin navigation, sidebar state, `⌘K` search, and query caches snappy without full-page reloads. |
| **Operational app / internal tool / SaaS without heavy public SEO** | **Vite SPA + Worker/API** | Start directly from `gh repo create <slug> --template ongkipro/volum-admin --private --clone`. |
| **Public SEO site + lightweight admin (3–8 simple CRUD/CMS screens)** | **Single Astro SSR app** | Do **not** split into a monorepo. Copy only `src/styles/theme.css`, needed `src/components/ui/*`, `DataState`, and table/form patterns into Astro. |
| **Single-repo full-stack SSR app on Next.js** | **Next.js App Router** | Reuse tokens, UI primitives, data-table, `DataState`, forms, charts, and layout conventions; port routing and server boundaries (see §4). |

### Hybrid monorepo auth & routing invariant

When running Astro (`domain.com`) + Vite admin (`apps/admin`) + API (`apps/worker`):

- Keep auth **same-origin** wherever possible (for example, route `/api/*` and static `/admin/*` assets through the same Worker/origin, or coordinate `HttpOnly; Secure; SameSite` cookies cleanly under one root domain). Avoid storing real session tokens in `localStorage` or splitting auth across messy CORS boundaries.
- Share Zod request/response schemas and domain types from `packages/shared` so Astro, Admin, and Worker stay type-locked in one commit and one CI run.

## 3. Existing-project rule (do not rewrite mature apps)

- Do **not** rewrite mature existing Astro or Vite admin applications into a different stack solely to match `volum-admin`.
- On existing Astro SSR admins (`AdminDocument.astro` + `AdminShell.tsx`), improve incrementally: align tokens and spacing to `volum-default`, adopt `DataState` variants (`loading`, `empty`, `filtered-empty`, `error`, `forbidden`), keep `AdminShell` as one hydrated React root with lazy dialogs/search, and enforce server-side guards.
- Do **not** maintain a rival 25-page Astro clone of `volum-admin`. Keep `volum-admin` as the single master visual and pattern reference unless ≥ 3 new Astro-only admins prove a thin Astro shell starter is genuinely needed.

## 4. Porting rules for Astro & Next.js

### Direct reuse (~80% of the repo)

- `src/styles/theme.css` (semantic light/dark tokens), `src/styles/index.css`, and `src/config/theme-presets.ts`
- `src/config/modules.ts` (plug-and-play navigation/module toggle registry)
- `src/components/dashboard/*` (`PageHeader`, `ChartCard`, `KpiCard`, `BarList`, `DateRangePicker`, `StatusBadge`) & `src/components/settings/*` (`SettingsCard`, `SettingsRow`)
- `src/components/ui/*` (inspect local RTL/custom edits before overwriting with shadcn CLI; see `README.md`)
- `src/components/data-table/*` (TanStack Table v8)
- `src/components/data-state.tsx`
- Form patterns (React Hook Form + Zod), confirm dialogs, Recharts patterns, and `DEVELOPMENT-MAP.xml` structure

### Framework-specific changes

- **Astro (`@astrojs/react` + `@astrojs/cloudflare`):**
  - React islands do **not** share React Context across separate islands. Never split `SidebarProvider`, `ThemeProvider`, `SearchProvider`, and page content into disconnected islands.
  - Use **one hydrated React shell root per admin page**: a thin `AdminDocument.astro` (`noindex`, anti-FOUC theme init, admin CSS) wrapping one `AdminShell.tsx` (`client:load`), using plain `<a href>` navigation keyed from `Astro.url.pathname` instead of TanStack Router.
  - Enforce authentication and role checks in Astro middleware / server frontmatter before rendering HTML.
- **Next.js (App Router):**
  - Replace `@tanstack/react-router` (`src/routes/`, `Link`, `useNavigate`, `useSearch`) with App Router (`app/`, `next/link`, `useRouter`, `useSearchParams`).
  - Add `'use client'` to interactive shells, tables, forms, drawers, and context providers.
  - Adapt `src/hooks/use-table-url-state.ts` to `useSearchParams` (or server pagination) and move auth, RBAC, and mutations to Server Components, middleware, Route Handlers, or Server Actions.

## 5. New-project bootstrap checklist (for AI agents)

When spinning up a new operational admin from `ongkipro/volum-admin`:

1. **Create from template:**
   ```sh
   gh repo create <slug> --template ongkipro/volum-admin --private --clone
   ```
2. **Re-identify the project:** Update `package.json` (`name`, `version`), `index.html` (`<title>`, meta tags, favicons), brand mark (`src/assets/logo.tsx`), sidebar workspace defaults, and `README.md`. Keep `THIRD-PARTY-NOTICES.md` intact.
3. **Prune & customize modules:** Toggle any of the 44 plug-and-play template domains in `src/config/modules.ts`, keep rich verticals organized under modular `src/features/<slug>/` directories (`data`, assets, composition, `*.test.tsx`), and configure Clerk (`VITE_CLERK_PUBLISHABLE_KEY`) or remove `src/routes/clerk/` and `@clerk/react`.
4. **Replace demo security & fixtures before any live data:**
   - Replace `src/stores/auth-store.ts` and `_authenticated` layout with real server-backed session checks, RBAC, tenant scoping, and 401/403 handling.
   - Replace demo routes (`tasks`, `users`, `apps`, `chats`, dashboard hardcoded KPIs) with explicit domain modules backed by `PRD.md` / `TASKS.md` and real API contracts.
   - Replace the reference templates at `/terms` and `/privacy` (`src/routes/(legal)/`) with organization-approved legal copy.
5. **Maintain contracts & verification:**
   - Keep `DEVELOPMENT-MAP.xml` updated in the same change as any route/section edit.
   - Keep `pnpm lint`, `pnpm knip`, `pnpm format:check`, `pnpm test` (`PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome` on Linux systems with system Chrome), and `pnpm build` green.
   - Verify changed UI routes against `design/admin-contract.json` (`390/1366/1536`) in a real browser across narrow/wide viewports and light/dark themes (for example, `node docs/check-route-matrix.mjs` and Playwright).
