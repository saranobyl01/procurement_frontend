# Heath & Keane Procurement Platform — Phase 1

Building the foundation of the procurement platform: design system, app shell, authentication, role-based routing, and the first three modules (Dashboard, Suppliers, RFQs) — all running on realistic mock data so screens are fully interactive before a backend exists.

## Two notes up front

- **Framework:** this project runs on TanStack Start (React + Vite + file-based routing), not Next.js. Everything else in your stack is used as specified: TypeScript, Tailwind, shadcn/ui, Lucide, Zustand, TanStack Query, React Hook Form + Zod, Recharts, Sonner. Route-based code splitting, lazy loading and SSR all work the same way.
- **Logo:** the Heath & Keane logo wasn't attached to the message. I'll build with a clean navy/gold wordmark placeholder and swap it the moment you upload the file.

## Design system

Locked to your visual spec before any screen is built.

- Palette as tokens: navy `#0F182E`, slate `#22324A`, gold `#C8A96A` (accents only), warm white `#FAFAF8`, surface `#FFFFFF`, border `#E6E8EB`, text `#1A1A1A` / `#6B7280`, plus success/warning/danger. Full dark-mode counterparts.
- Typography: Playfair Display for auth pages, major page titles and empty states; Inter everywhere else in the app UI.
- 8px spacing scale, 8px radius, thin borders, soft shadows, 1440px max content width, 150–200ms transitions. No gradients, no glass, no glow.
- Status badges as a single subtle-badge component covering every RFQ / PO / shipment state.

## App shell

- Fixed left sidebar: Dashboard, Suppliers, RFQs, Quotations, Purchase Orders, Shipments, Inventory, Documents, AI Assistant, Reports, Settings. Collapsible to an icon rail.
- Top bar: global search, notifications, workspace switcher, user menu.
- Shared page primitives: page header, data table (search, filters, sort, sticky header, pagination, row actions, bulk select), loading skeletons, empty states, error states, confirm dialogs, slide-over panel, toasts.
- Desktop-first, degrading cleanly to tablet and mobile.

## Authentication

Email + password, mock-backed for now. Sign in, forgot password, reset password, session persisted in Zustand, logout with cache teardown. Three roles — Buyer, Supplier, Admin — with a role switcher on the sign-in screen so you can preview each side. Protected routes live behind an `_authenticated` gate; role-specific areas behind nested gates.

## Phase 1 modules

1. **Buyer dashboard** — KPI cards (active suppliers, pending RFQs, open POs, shipments in transit), two monochromatic Recharts panels, activity feed, status summaries, quick actions.
2. **Suppliers** — table with search, filters, sort, favourites, bulk actions; add/edit in a slide-over with RHF + Zod; delete confirmation; supplier detail page.
3. **RFQs** — list with status tracking (Draft, Sent, Viewed, Responded, Closed), multi-step create/edit form with line items, RFQ detail with supplier response comparison table, send action.

Remaining modules (Quotations, POs, Shipments, Inventory, Documents, Supplier Portal, AI, Subscription, Notifications) get placeholder routes with proper empty states so navigation is complete, then get built in later phases.

## Technical approach

- Mock data layer under `src/mocks/` (typed entities + seeded fixtures) behind an async API module with artificial latency, so every screen uses TanStack Query exactly as it will against FastAPI.
- A single `src/lib/api-client.ts` Axios instance with JWT interceptor, error normalisation and retry, wired to the mock layer via a swappable adapter. Switching to your FastAPI base URL later is a one-file change.
- Zustand for auth/session and UI state; TanStack Query for all server state, caching, pagination and debounced search.
- Route-level code splitting per module, lazy-loaded charts, per-route head metadata.

## Deliverable of this phase

A production-quality, fully navigable procurement frontend with real interaction on mock data — ready to point at the FastAPI backend and ready for the remaining modules.
