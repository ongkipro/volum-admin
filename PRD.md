# PRD — volum-admin Premium Template Suite

## 1. Overview

`volum-admin` is the primary reusable, independent admin dashboard template for Volum (`ongkipro/volum-admin`), built on locally owned shadcn/ui and Radix primitives. This initiative upgrades the baseline template into a comprehensive, modular, plug-and-play admin dashboard suite using `shadcnuikit.com/dashboard/default` strictly as a non-linked UI/UX design reference (no external template links, third-party pricing, or copied code/assets) while preserving `volum-admin`'s engineering contracts, accessibility, RTL/LTR support, TanStack Router/Query/Table v8 architecture, and clean-room code quality.

## 2. Hard Boundaries & Non-Goals

- **Clean-room implementation only:** All code, tokens, data fixtures, and components are written originally for `volum-admin`. No proprietary third-party code is copied. `THIRD-PARTY-NOTICES.md` and upstream attribution remain intact.
- **UI pattern template with demo fixtures:** `_authenticated` routes, `src/stores/auth-store.ts`, notifications, billing, and CRUD widgets are demo UI patterns—never real authentication, authorization, tenant isolation, or persistence.
- **No commercial promo chrome:** Marketing banners, pricing upgrade traps, external promo links, and "Coming soon" placeholders are excluded.
- **Accessibility & verification standards:** Every interactive icon control must provide an accessible `aria-label`. Light/dark themes, RTL/LTR direction, responsive layouts (`390px` mobile and `1440px` desktop), `pnpm lint`, `pnpm knip`, `pnpm format:check`, `pnpm build`, and Vitest browser tests must pass.

## 3. Modular Plug-and-Play Architecture

- Feature modules are registered via `src/config/modules.ts` (`DEFAULT_ENABLED_MODULES`, `isModuleEnabled`) so downstream projects can toggle entire domains on or off cleanly.
- TanStack Router `autoCodeSplitting: true` keeps leaf routes lazy-loaded.
- Theme customization is token-driven via CSS custom properties (`src/config/theme-presets.ts`, `ThemeProvider`, `FontProvider`, `LayoutProvider`, `DirectionProvider`).

## 4. Phased Delivery Scope

**Status:** Phases 1–7 are implemented on `main`. See `TASKS.md` for completion records and `DEVELOPMENT-MAP.xml` for canonical current route paths.

- **Phase 1:** Foundation & Theme Engine (18 theme & chart color presets, 9 body + 7 display fonts, radius/scale/content-layout), Upgraded Customizer Drawer, Global Shell (`AppHeader`, `WorkspaceSwitcher`, `NotificationsDropdown`, `ProfileDropdown` with Dark Mode switch, Sidebar search & module registry), Reusable Dashboard/Settings Primitives (`DateRangePicker`, `StatusBadge`, `KpiCard`, `SettingsCard`, `Progress`), Classic Dashboard (`/`) bento overhaul, and Settings Suite overhaul + Billing tab (`/settings/billing`).
- **Phase 2:** Core Pages (`/notifications`, `/apps/api-keys`, `/pages/profile`, `/pages/user-profile`, `/pages/onboarding-flow`, Empty States `01–04`, Pricing `column`/`table`/`single`, Auth `v1`/`v2`/register/forgot-password, Error pages `403`/`404`/`500`).
- **Phase 3:** E-Commerce & Payment (`/dashboard/ecommerce`, Products list/detail/create, Orders list/detail, Payment Balances & Transactions).
- **Phase 4:** Business Operations (`/dashboard/sales`, `/dashboard/crm`, `/dashboard/hr`, `/dashboard/finance`, `/dashboard/affiliate/*`, `/dashboard/project-management/*`).
- **Phase 5:** Vertical & Analytics (`/dashboard/website-analytics`, `/dashboard/ai-analytics`, `/dashboard/file-manager`, `/dashboard/crypto`, `/dashboard/academy/*`, `/dashboard/hotel/*`, `/dashboard/real-estate/*`, `/dashboard/hospital-management`, `/dashboard/logistics/*`).
- **Phase 6:** Productivity & POS Apps (Kanban, Notes, Mail, Calendar, Todo List, File Manager, Social Media, Workflow Automation, POS System & Tables).
- **Phase 7:** AI Apps & Real Widgets (AI Chat v1/v2, Image Generator, Text to Speech, and complete Fitness/E-commerce/Analytics Widgets).
