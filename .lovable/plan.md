# Logo integration + Phase 2

## Part 1 — Ship the real logo

The uploaded mark is a light serif "HEATH & KEANE" wordmark on deep navy — exactly the brand palette already in the design system.

- Register the upload as a project asset and replace the "HK" placeholder inside `BrandMark`.
- Two variants driven by the existing `compact` prop:
  - Full: the wordmark, sized to the sidebar/auth-panel width.
  - Compact (collapsed sidebar rail): a cropped "H&K" monogram derived from the same artwork.
- Because the wordmark is light-on-navy, it renders as-is on the navy sidebar and navy auth panel. For the light auth column on mobile and any warm-white surface, use a navy-ink version of the same wordmark so it stays legible in both themes.
- Favicon: generate a square monogram from the logo, write it to `public/favicon.png`, point the root route at it, and drop the default `favicon.ico`.

## Part 2 — What comes next

Phase 1 is done: design system, auth (sign in / forgot / reset), gated app shell, buyer dashboard, supplier CRM, RFQ list. Suggested order from here:

1. **Finish the RFQ module** — multi-step create/edit with line items, RFQ detail page, supplier response comparison table, send action.
2. **Quotations + Purchase Orders** — quote comparison and award, PO generation from an awarded quote, PO list/detail with approval states.
3. **Shipments + Inventory** — shipment tracking timeline, milestone updates, stock levels with reorder thresholds.
4. **Documents, Supplier Portal, Notifications, Subscription** — the remaining spec modules.
5. **Backend swap** — point `api-client.ts` at the FastAPI base URL and retire the mock adapter.

Each module keeps using the mock API layer with TanStack Query, so the FastAPI cutover stays a one-file change.

## Technical notes

- Asset handled via the Lovable asset pointer (`src/assets/*.asset.json`), not a binary committed to the repo; favicon is the one exception and lands in `public/`.
- Only `src/components/layout/brand-mark.tsx`, `src/routes/__root.tsx`, and `public/` change for Part 1.
