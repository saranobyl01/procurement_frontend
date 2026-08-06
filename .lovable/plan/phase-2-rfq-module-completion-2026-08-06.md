# Phase 2 — RFQ Module Completion

Phase 1 is live: auth, gated shell, buyer dashboard, supplier CRM, and the RFQ list. Phase 2 finishes the RFQ module so it becomes a full end-to-end workflow before moving to quotations and orders.

## Scope

Complete the RFQ experience for a buyer: create, edit, view, filter, send, and compare supplier responses.

## What we will build

1. **RFQ list improvements**
   - Status filter tabs (All / Draft / Sent / Viewed / Responded / Closed) and search.
   - "New RFQ" button routing to the create form.
   - Row clicks navigating to the RFQ detail page.

2. **Multi-step RFQ create/edit form** (`/rfqs/new` and `/rfqs/:id/edit`)
   - Step 1: RFQ details — title, category, currency, delivery terms, due date, notes.
   - Step 2: Line items — editable description, quantity, unit, target price; add/remove rows; running totals.
   - Step 3: Suppliers — multi-select from the supplier list with category matching.
   - Save as draft or send immediately; draft keeps status `draft`, send flips it to `sent`.
   - React Hook Form + Zod for validation; TanStack Query mutation with invalidation.

3. **RFQ detail page** (`/rfqs/:id`)
   - Header with reference, status badge, due date, actions (edit, send, close, delete).
   - Summary card: category, currency, delivery terms, total target value, invited suppliers.
   - Line items table.
   - Supplier response comparison table with unit price, total price, lead time, incoterm, validity, notes; highlight best price and fastest lead time.
   - Empty state when no responses yet.

4. **Mock API updates**
   - `updateRfq` already supports edits; extend `createRfq` to build reference from the same counter.
   - Add a `sendRfq(id)` helper that sets status from `draft` to `sent` and records an activity entry.
   - Add a `closeRfq(id)` helper that sets status to `closed`.
   - Seed at least one additional RFQ response so the comparison table has richer data.

5. **Routes created**
   - `src/routes/_authenticated/rfqs.new.tsx`
   - `src/routes/_authenticated/rfqs.$id.tsx`
   - `src/routes/_authenticated/rfqs.$id.edit.tsx` (or edit as a modal inside the detail page).

## Out of this phase (kept for later)

- Quotations, purchase orders, shipments, inventory, supplier portal, documents, AI, notifications, and subscription.
- Real FastAPI backend integration (still mock API).

## Deliverable

A fully navigable RFQ workflow: list → create → edit → detail → send → compare responses, all on mock data, ready for the next module (quotations and POs).
