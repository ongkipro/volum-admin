# TASKS — volum-admin Premium Template Suite

Sole execution queue for `/home/ongki/Projects/volum-admin` (`main`).

## Phase 1: Foundation, Theme Customizer, Shell, Classic Dashboard & Settings/Billing

- [x] **T-101** Design system tokens, Google Fonts (`index.html`, `src/config/fonts.ts`), 18-preset theme & chart color engine (`src/config/theme-presets.ts`), and provider updates (`ThemeProvider`, `FontProvider`, `LayoutProvider`, `Main`).
- [x] **T-102** Upgrade `ConfigDrawer` with Theme Color, Chart Colors, Body/Display Fonts, Radius, Scale, Content Layout, Randomize, and full Reset + expand `config-drawer.test.tsx`.
- [x] **T-103** Global shell upgrades: `src/config/modules.ts` registry, `WorkspaceSwitcher` (with Create Workspace dialog), `NotificationsDropdown` (with inline Accept/Decline), `AppHeader`, embedded Sidebar `Search... ⌘K`, `NavGroup` module filtering & `New` badge styling, and `ProfileDropdown` with inline Dark Mode switch.
- [x] **T-104** Reusable primitives: `Progress`, `DateRangePicker` (8 presets + calendar range), `StatusBadge`, `KpiCard`, and `SettingsCard` / `SettingsRow`.
- [x] **T-105** Classic Dashboard (`/`) overhaul: DateRangePicker + CSV Export, Overview & Analytics tabs (no disabled placeholders), 7 interactive bento cards (Team Members with working Invite + Role popover, Subscriptions & Revenue sparklines, Quick Chat with New message dialog, Exercise Minutes dual-line chart, Latest Payments filterable/paginated table with row menu & detail dialog, conditional Payment Method form for Card/PayPal/Apple Pay) + `dashboard/index.test.tsx`.
- [x] **T-106** Settings suite overhaul (`Profile`, `Account` + Password card, new `Billing` tab `/settings/billing` with Plan/Methods/Invoices, `Appearance`, `Notifications`, `Display`) using `SettingsCard` / `SettingsRow` horizontal rows & dirty-state footers.
- [x] **T-107** Update `DEVELOPMENT-MAP.xml`, run `pnpm format`, `pnpm lint`, `pnpm knip`, `pnpm build`, `pnpm format:check`, `pnpm test`, and verify light/dark desktop (`1440x900`) and mobile (`390x844`) renders via Playwright.

## Phase 2: Core SaaS Pages & Authentication

- [x] **T-201** Notifications Center (`/pages/notifications`) with All/Unread tabs, type filter, search, and time-grouped actions.
- [x] **T-202** API Keys Management (`/apps/api-keys`) with plan summary, create/revoke/regenerate dialogs, and copy key.
- [x] **T-203** Profile V1 & V2, Onboarding Wizard, and Empty States 01–04.
- [x] **T-204** Pricing (Column/Table/Single) + Auth `sign-up-2` polish.

## Phase 3: E-Commerce & Payment Suite

- [x] **T-301** E-Commerce Dashboard + Products (List, Detail, Create) + Orders (List, Detail).
- [x] **T-302** Payment Dashboard (Balances & Currency Converter) + Transactions table.

## Phase 4: Business Operations Suite

- [x] **T-401** Sales, CRM, HR, and Finance Dashboards.
- [x] **T-402** Affiliate Suite (Overview, Campaigns, Links, Conversions, Payouts) & Project Management Suite.

## Phase 5: Vertical & Analytics Suite

- [x] **T-501** Website Analytics, AI Analytics, File Manager Overview, Crypto, and Academy/Courses.
- [x] **T-502** Hotel Management + Bookings Grid, Real Estate Suite, Hospital Management, and Logistics Suite.

## Phase 6: Productivity & POS Apps

- [x] **T-601** Kanban Board, Notes App, Mail Client, Event Calendar, Todo List, and File Explorer.
- [x] **T-602** Social Media Feed, Visual Workflow Builder, and POS System (Menu + Tables).

## Phase 7: AI Apps & Real Widgets

- [x] **T-701** AI Chat V1/V2, AI Image Generator, and Text to Speech studio.
- [x] **T-702** Fitness, E-Commerce, and Analytics Ready-made Widget Galleries (zero placeholders).

## Navigation and reference quality

Local tooling in the handoff worktree; the remaining suggestions do not
block UI work. Recheck the target revision before integration.

- [x] **T-801** Check `DEVELOPMENT-MAP.xml` against source. Report duplicate
  IDs, broken `uses` references, missing owners and unmapped leaf routes.
  Classify layouts, pathless groups and generated files separately. Prove the
  check catches an invalid reference and a missing leaf on disposable copies.
- [x] **T-802** Add a read-only lookup by keywords, URL or page/section
  ID. Return the matching page, section, shared
  owners and demo state from XML. No second hand-maintained route index.
  See [agent lookup](docs/TEMPLATE-USAGE.md#agent-lookup).
- [x] **T-803** Record scoped regression evidence for shared UI changes.
  Trace direct consumers, include a second affected module and log any
  untested routes. Exercise a custom page size, filtered navigation and
  keyboard focus return where applicable. Keep demo actions distinct from
  real writes; never mark the entire template verified from sampled screens.
  See [sampled regression evidence](docs/TEMPLATE-USAGE.md#sampled-regression-evidence).
- [x] **T-804** If streaming is required, compare the existing `buildRichDemoReply`
  path in `ai-chat-v1` and `ai-chat-v2` against an isolated
  [scripted AI SDK fixture](https://ui.shadcn.com/docs/helpers/ai-sdk).
  Keep the current dependency-free replies for static demos. Check package
  compatibility before any adoption; no provider, credentials or registry
  overwrite. Verify stop, error, keyboard submit, no duplicate replies,
  thread switching during a pending reply and mobile drawer focus return.
  See [AI chat demo comparison](docs/TEMPLATE-USAGE.md#ai-chat-demo-streaming-vs-scripted-ai-sdk-fixture-t-804).
