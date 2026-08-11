# Heath & Keane Procurement Platform — Phase 5: Reports & Analytics

## Goal
Turn the operational data accumulated across phases 1–4 (suppliers, RFQs, quotations, purchase orders, shipments, inventory) into decision-support reports for the buyer — spend analysis, supplier scorecards, sourcing analytics, and inventory valuation — with CSV export.

## Why this next
The full procurement lifecycle (RFQ → Quotation → PO → Shipment → Inventory receipt) is now interactive and backed by rich mock data, but the buyer has no way to analyse trends, compare supplier performance, or quantify savings. Reports is the highest-leverage module: it reuses all existing data, needs no new infrastructure (Recharts is already installed), and directly serves the platform's core buyer persona. The placeholder `/reports` route already exists in the sidebar under Workspace.

## Scope

### 1. Report types (four reports, tabbed on `/reports`)
- **Spend Analysis** — committed spend by month (line/area trend, reusing the `spendByMonth` data plus computed PO-value-by-month), spend by supplier (top 10, bar chart), spend by category (donut). Summary KPIs: total spend YTD, avg monthly spend, largest single PO.
- **Supplier Scorecard** — table of all active suppliers with: on-time delivery rate, quality rating, open orders, total awarded spend (sum of POs per supplier), RFQ response count. Sortable columns. Highlight best/worst on-time rate.
- **Sourcing Analytics** — RFQ funnel (counts by stage), average RFQ cycle time (createdAt → closed/responded), response rate (% of invited suppliers that responded across all RFQs), savings realised (sum of `targetPrice - awardedUnitPrice` × quantity for awarded quotations, per RFQ). 
- **Inventory Valuation** — total stock value (Σ quantity × unitCost), value by category (bar), low/out-of-stock item count, items below reorder point with suggested reorder quantity, stock-status breakdown (donut).

### 2. Mock API additions (`src/mocks/api.ts`)
All computed from existing stores — no new seed data required.
- `getSpendAnalysis(): Promise<SpendAnalysis>` — aggregates PO totals by month, by supplier (top 10), by supplier category; computes total spend, avg monthly, largest PO.
- `getSupplierScorecard(): Promise<SupplierScorecardRow[]>` — joins suppliers with POs (total spend, open order count) and RFQ responses (response count); includes onTimeRate and rating from supplier records.
- `getSourcingAnalytics(): Promise<SourcingAnalytics>` — RFQ funnel counts, response rate, avg cycle time, savings per RFQ (target vs awarded).
- `getInventoryValuation(): Promise<InventoryValuation>` — total value, value by category, stock-status counts, low-stock items with reorder suggestions.

### 3. Types (`src/types/index.ts`)
Add interfaces: `SpendAnalysis`, `SpendByMonthPoint`, `SpendBySupplierPoint`, `SpendByCategoryPoint`, `SupplierScorecardRow`, `SourcingAnalytics`, `RfqSavingsRow`, `InventoryValuation`, `InventoryValuationByCategory`, `LowStockAlert`.

### 4. CSV export utility (`src/lib/csv.ts`)
A small `exportToCsv(filename, rows)` helper that serialises an array of flat objects to a CSV string and triggers a browser download via a Blob URL. Each report's table gets an "Export CSV" button in its header.

### 5. UI (`src/routes/_authenticated/reports.tsx`)
Replace the placeholder. Page structure:
- `PageHeader` with an "Export" affordance context per tab.
- A `Tabs` control (Spend, Suppliers, Sourcing, Inventory) — same shadcn Tabs pattern used on the RFQ and PO list pages.
- Each tab renders a report section component:
  - `src/components/reports/spend-analysis.tsx`
  - `src/components/reports/supplier-scorecard.tsx`
  - `src/components/reports/sourcing-analytics.tsx`
  - `src/components/reports/inventory-valuation.tsx`
- Each section: KPI row at top, charts (Recharts: AreaChart/BarChart/PieChart), and a detail table with CSV export button. Loading skeletons + error states via the existing `table-shell` `ErrorState`.
- Currency formatting helper (`src/lib/format.ts`) for EUR/USD/GBP amounts with locale-aware formatting.

### 6. Navigation & dashboard links
- The sidebar already links to `/reports`; no change needed.
- Add a "View reports" quick-link from the dashboard header actions (alongside "New RFQ").

## Out of scope
- Documents, AI Assistant, Settings, Notifications, Subscription, Supplier Portal — remain placeholders for later phases.
- PDF export (CSV only for this phase; PDF can follow once Documents infrastructure exists).
- Saved/scheduled reports and email delivery — future phase.
- Real backend aggregation — all computed in the mock layer, ready to swap for FastAPI endpoints later.

## Deliverable
A fully interactive `/reports` page with four analytical views, charts, sortable tables, and CSV export — all computed from the existing mock data stores, with no new seed data and no new dependencies.
