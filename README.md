# volum-admin

Independent, modular admin dashboard UI template built on locally owned shadcn/ui (Radix) primitives and maintained as the primary reference implementation for Volum admin interfaces. Upstream provenance and attribution are recorded in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Reuse the shell, navigation, tables, forms, overlays, themes, and responsive patterns. Business modules are examples: dashboard metrics, tasks, users, app connections, and chats use demo data. The ordinary `_authenticated` layout is **not an authentication guard**. Clerk is an optional, separate integration; its user table still uses demo data.

<picture>
  <source
    media="(prefers-color-scheme: dark)"
    srcset="src/features/auth/sign-in/assets/dashboard-dark.png"
  />
  <img
    alt="volum-admin classic dashboard preview"
    src="src/features/auth/sign-in/assets/dashboard-light.png"
    width="1440"
  />
</picture>

## Highlights

- **95 mapped leaf routes** across dashboards, commerce, operations, verticals, productivity apps, AI apps, widgets, auth, settings, error, and legal reference screens (plus `6` layouts, `4` pathless groups, lazy-loaded via TanStack Router).
- **44 toggleable modules** registered in `src/config/modules.ts` for plug-and-play pruning.
- **Theme & typography engine:** 18 theme and chart color presets (`src/config/theme-presets.ts`), 9 body font options and 7 display font options (`src/config/fonts.ts`), radius/scale/content-layout controls, Light/Dark/System modes, and LTR/RTL support.
- **Shared patterns & primitives:** locally owned shadcn/Radix UI primitives (`src/components/ui/`), TanStack Table v8 helpers, `DataState`, `DateRangePicker`, `KpiCard`, `ChartCard`, `SettingsCard`/`SettingsRow`, and RFC-safe CSV export.
- **Repository & route maps:** `CODEMAP.md` (architecture map & Quick find, compatible with the optional local `codemap` CLI) paired with `DEVELOPMENT-MAP.xml`, a zero-dependency Python 3.9+ validator/lookup (`docs/development-map.py`), and a 160-check Playwright route matrix (`docs/check-route-matrix.mjs`).

## Use this template

Click **Use this template** on GitHub, create a new repository with GitHub CLI:

```sh
gh repo create my-admin --template ongkipro/volum-admin --private --clone
```

(Switch `--private` to `--public` if desired), or clone directly:

```sh
git clone https://github.com/ongkipro/volum-admin.git
```

See [docs/TEMPLATE-USAGE.md](docs/TEMPLATE-USAGE.md) for the new-project bootstrap checklist and stack selection guidance.

## Run locally

Use Node.js 24 and pnpm with the committed lockfile:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

No credentials are needed for the ordinary demo pages. Clerk routes show setup guidance when no publishable key is configured. Never put private credentials into Vite client environment variables.

With pnpm 12+, lifecycle build scripts are explicitly configured in `pnpm-workspace.yaml` (`allowBuilds`). Review any newly reported package and its lifecycle scripts before changing that file; do not disable the policy globally. A blocked install is not a successful installation.

## Checks

```sh
pnpm lint
pnpm knip
pnpm build
pnpm test
pnpm format:check
python3 docs/development-map.py --check
python3 docs/test-development-map.py
node docs/check-route-matrix.mjs
```

Tests use Vitest browser mode and Playwright Chromium. `docs/check-route-matrix.mjs` runs against `dist/` (after `pnpm build`) and respects `PLAYWRIGHT_CHROMIUM_EXECUTABLE`. The declared Playwright version needs its matching browser binary. The upstream `test:browser:install` script also installs OS dependencies; inspect it before use. For a user-local browser download only, use `pnpm exec playwright install chromium`. On machines with an existing Chrome/Chromium binary, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome` when running `pnpm test`.

## Development dictionary

[DEVELOPMENT-MAP.xml](DEVELOPMENT-MAP.xml) is the canonical page/section inventory, not an execution queue. It maps URL patterns to route files, component owners, shared sections, fields, dialogs, data sources, and known implementation gaps. Its vocabulary is defined inside the XML.

- Start with the page URL, then locate its section and source file.
- Shared sections are defined once and referenced by ID.
- `demo` means a UI example, not persisted business behavior.
- `local` means browser-local behavior; `provider` means optional Clerk behavior.
- `placeholder`, `disabled`, and `missing` are explicitly incomplete.
- Update the map in the same change as a route or section change.
- Source code wins if the map drifts; do not edit `src/routeTree.gen.ts` by hand.
- Validate and search the dictionary without running the app via `python3 docs/development-map.py --check` and `python3 docs/development-map.py --find <query>` (see [docs/TEMPLATE-USAGE.md#agent-lookup](docs/TEMPLATE-USAGE.md#agent-lookup)).

Repository code map & Quick find: [CODEMAP.md](CODEMAP.md) (validated locally via `codemap --check` when installed; not required in CI). Agent instructions: [AGENTS.md](AGENTS.md). Stack selection, hybrid Astro + Vite monorepo recommendations, and Astro/Next.js porting rules: [docs/TEMPLATE-USAGE.md](docs/TEMPLATE-USAGE.md).

## Structure

| Path                               | Responsibility                                       |
| ---------------------------------- | ---------------------------------------------------- |
| `src/routes/`                      | TanStack Router route definitions and URL validation |
| `src/features/`                    | Modular domain features (`<slug>/`), forms, tables   |
| `src/config/modules.ts`            | Plug-and-play module enable/disable registry         |
| `src/config/theme-presets.ts`      | 18 theme/chart color presets, radii, scales          |
| `design/admin-contract.json`       | Measured UI geometry and surface contract            |
| `src/components/layout/`           | Sidebar, header, navigation, workspace switcher      |
| `src/components/dashboard/`        | Shared KPI, chart, bar-list, status, and date cards  |
| `src/components/settings/`         | Horizontal row & dirty-aware settings cards          |
| `src/components/data-table/`       | Reusable table controls                              |
| `src/components/ui/`               | Locally owned shadcn/Radix primitives                |
| `src/lib/csv.ts`                   | Shared RFC-safe CSV export helper                    |
| `src/context/`                     | Theme, font, direction, layout, search preferences   |
| `src/hooks/use-table-url-state.ts` | Table search and pagination URL state                |
| `src/styles/theme.css`             | Light/dark semantic tokens                           |
| `src/stores/auth-store.ts`         | Demo client auth state, not server authorization     |

Stack: React 19, TypeScript, Vite 8, Tailwind 4, TanStack Router/Query/Table v8, React Hook Form, Zod, Zustand, Recharts, and optional Clerk. Package versions are owned by `package.json` and `pnpm-lock.yaml`.

## Pattern maintenance

Preserve the existing density, responsive navigation, keyboard behavior, and light/dark themes. Rebranding currently uses the existing Command mark; a distinct logo is not yet designed. Keep provider logos and library names accurate.

Some UI primitives have upstream RTL/custom modifications: scroll-area, sonner, separator, alert-dialog, calendar, command, dialog, dropdown-menu, select, table, sheet, sidebar, and switch. Inspect local differences before replacing components through the shadcn CLI.

New operational modules belong in modular `src/features/<slug>/` folders (data, icons/assets, view composition, focused `*.test.tsx`) synced with `DEVELOPMENT-MAP.xml` and gated through `src/config/modules.ts`. They need their own roles, permissions, lifecycle, API, loading/error states, and persistence contracts; existing demo actions, local toggles, legal templates, and success toasts are not those contracts.

Demo avatars in `public/images/avatars/` (25 files) are placeholder portraits sourced from pravatar.cc, and demo photos in `public/images/{academy,notes,pos,products,real-estate,social}/` (30 files) are AI-generated placeholder assets. Replace all placeholder media before production use. This is a standalone, independent theme with no external template store links or third-party checkout/pricing URLs; the `/pages/pricing/*` screens are local, toggleable demo UI patterns.

## License and upstream provenance

Baseline: `e16c87f213a5ba5e45964e9b67c792105ec74d26` (upstream package version 2.2.1).
The root LICENSE file has been replaced by [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md), preserving the original copyright and permission notice in full. Rebranding does not remove that notice.

Upstream code from `satnaing/shadcn-admin` remains licensed under the MIT License in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). This template is maintained for internal personal and team use. No separate root `LICENSE` file is included for `volum-admin` additions (all rights reserved).

Repository: [ongkipro/volum-admin](https://github.com/ongkipro/volum-admin) (public template repository). Upstream provenance is `satnaing/shadcn-admin`; keep `origin` pointing to `ongkipro/volum-admin` and `upstream` (optional) pointing to `satnaing/shadcn-admin`. No production hostname or deployment target has been assigned.
