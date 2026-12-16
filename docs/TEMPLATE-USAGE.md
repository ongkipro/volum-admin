# Template Usage & Stack Adoption Guide

Decision guide and handoff notes for AI agents and engineers adopting `volum-admin` in future projects. Keep `README.md` for local operation and `DEVELOPMENT-MAP.xml` as the page/section dictionary; this file owns stack selection, porting boundaries, and project bootstrap guidance.

## 1. What this repository is

- **GitHub Template Repository:** `ongkipro/volum-admin` (private, `main` branch).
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
   - Verify changed UI routes against `design/admin-contract.json` (`390/1366/1536`, e.g. `ui-audit check <url> --surface admin --contract design/admin-contract.json`) in a real browser across narrow/wide viewports and light/dark themes (`ui-audit` + Playwright).
