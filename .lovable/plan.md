# Heath & Keane Procurement Platform — Phase 3

## Goal

Connect the RFQ workflow to downstream procurement decisions: build the Quotations module (collect, compare, and award supplier quotes) and the Purchase Orders module (generate and track awarded orders). Both run on the existing mock API layer, so the FastAPI cutover remains a single-file change later.

## Scope

### 1. Quotations

- **Quotations list** at `/quotations`: table of all submitted supplier quotes with status (Pending / Awarded / Rejected), linked RFQ reference, supplier, total value, lead time, and Incoterm. Search, filter by status, and sort.
- **Quote detail** at `/quotations/$id`: summary of the quoted line items, supplier info, and comparison against the original RFQ target prices. Award / reject actions.
- **Award flow**: from an RFQ detail page, pick the best response (or any valid response) and convert it into an awarded quotation. Updates RFQ status to `closed` and the winning quote to `awarded`.
- **Supplier-side quote creation**: from the RFQ detail, add a manual supplier response so the comparison table can show more bids and the award action can be exercised.

### 2. Purchase Orders

- **PO list** at `/purchase-orders`: table with status (Draft / Sent / Confirmed / In Production / Shipped / Delivered / Cancelled), supplier, total, order date, and expected delivery. Search, filter, sort.
- **PO creation** at `/purchase-orders/new`: generate a PO from an awarded quotation (pre-filled supplier, line items, prices, terms) or create a standalone PO.
- **PO detail** at `/purchase-orders/$id`: summary cards, line items, status timeline, and actions (Send / Confirm / Mark shipped / Mark delivered / Cancel).
- **Status progression**: a simple state machine to move POs through the fulfillment lifecycle, with activity log entries in the dashboard.

### 3. Mock data & API updates

- Extend `src/types/index.ts` with `Quotation`, `QuotationStatus`, `PurchaseOrder`, `PoStatus`, and their related form types.
- Extend `src/mocks/data.ts` with seed quotations and purchase orders tied to existing RFQs and suppliers.
- Extend `src/mocks/api.ts` with CRUD and state-transition methods: `listQuotations`, `getQuotation`, `awardQuotation`, `rejectQuotation`, `createQuotationFromRfqResponse`, `listPurchaseOrders`, `getPurchaseOrder`, `createPurchaseOrder`, `updatePurchaseOrderStatus`, `deletePurchaseOrder`, plus activity logging for each transition.
- Keep the mock layer latency to preserve the realistic async feel of TanStack Query.

### 4. Shared UI additions

- Re-use `PageHeader`, `StatusBadge`, `TableShell`, `EmptyState`, and the existing card/table patterns.
- Add a `Timeline` component for PO status progression.
- Add an `AwardQuoteDialog` component for selecting and confirming a winning quotation from the RFQ detail page.

### 5. Navigation & routes

- Replace the placeholder `/quotations` and `/purchase-orders` routes with full list, new, detail, and edit routes.
- Add `/quotations/$id` and `/purchase-orders/$id` leaf routes.
- Add `/purchase-orders/new` route.
- Wire sidebar links so the Operations menu is fully navigable.

## Deliverable

A buyer can now: view all quotes, award a quote from an RFQ, generate a purchase order from that award, and advance the PO through its fulfillment lifecycle. The dashboard activity feed reflects these events. All screens remain on mock data, ready for the FastAPI backend swap.

## Technical notes

- Continue using TanStack Query (`useSuspenseQuery`, `useMutation`, `queryClient.invalidateQueries`) and React Hook Form + Zod for forms.
- Route-level code splitting via TanStack Router; keep component functions non-exported.
- No new dependencies expected; use existing shadcn components (Table, Dialog, Card, Select, Button, Badge, Tabs, Timeline).
- No backend or Lovable Cloud changes needed for this phase.
