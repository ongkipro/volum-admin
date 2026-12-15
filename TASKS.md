# TASKS — volum-admin Premium Template Suite

Sole execution queue. Work occurs in `/home/ongki/Projects/volum-admin-premium` (`feat/premium-template-suite`).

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
