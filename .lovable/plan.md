# Next Steps — Cleanup of Pushed Changes + Phase 6: Documents & Supplier Portal

## What your pushed changes did

The "Major UI Changes and Bug Fixes" commit is a broad visual refinement pass: new metric cards, a richer sidebar and top bar, a reworked sign-in screen, upgraded buttons/inputs/tabs/skeletons, polished report sections, and a set of new styling touches (paper-texture background, gold selection colour, refined scrollbars, shimmer loading animation, double-rule section accents).

Two leftovers came in with it:
- A stray file named `src/r` — a full copy of the dashboard page saved under the wrong name. It is not part of the app and is dead weight.
- `eslint-redesign.json` — a large binary-ish file at the project root that is not referenced by any config.

## Step 1 — Tidy up (quick)

- Delete the stray `src/r` copy and `eslint-redesign.json`.
- Run a full type check and a click-through of the main screens (dashboard, suppliers, RFQs, quotations, orders, shipments, inventory, reports) to confirm the redesign left nothing broken.
- Fix any issues that surface.

## Step 2 — Phase 6: Documents & Supplier Portal

The last remaining gaps in the buyer lifecycle are document handling and giving suppliers their own view. Everything else (sourcing through inventory and reports) is now built.

### Documents (`/documents`)
- Replace the placeholder with a document library: searchable, filterable table of files with name, type (contract, certificate, invoice, packing list, quote), linked record (supplier / RFQ / PO / shipment), owner, size, expiry date and upload date.
- Upload panel: drag-and-drop, tag the document type, and optionally link it to a supplier, RFQ, purchase order or shipment.
- Expiry tracking: certificates nearing or past expiry surface as a warning strip at the top plus a status badge.
- Document detail drawer: metadata, version list, share/download actions, activity trail.
- Contextual document lists on existing detail pages — supplier, RFQ, purchase order and shipment pages each gain a "Documents" section showing linked files.

### Supplier Portal
- A supplier-role view reusing the existing role switcher: when signed in as Supplier, the sidebar shows a reduced menu (My RFQs, My Quotes, My Orders, My Documents, Profile).
- Supplier RFQ inbox — invitations received, with a respond form that writes back a quotation.
- Supplier order list — POs awarded to them, with the ability to confirm and mark as shipped.
- Supplier profile page — company details, categories, certificates (reusing the document upload).

### Data layer
- New `Document` type and seed set covering contracts, certificates, invoices and packing lists across existing suppliers and orders.
- Mock API: list/filter documents, upload (stored in memory, file kept as an object URL), link/unlink to a record, delete, and supplier-scoped queries for the portal.
- Uploads are simulated in the browser only; nothing persists across a reload until a real backend is connected.

## Out of scope for this phase
- AI Assistant, Settings & Notifications, Subscription & Billing — later phases.
- Real file storage and PDF generation — needs a backend.

## Technical notes
- Stray `src/r` and `eslint-redesign.json` removed; no route or import references them.
- New route files: `documents.index.tsx`, plus a `portal/` group under `_authenticated` gated on the auth store's role.
- Document state lives in a `documentStore` in `src/mocks/api.ts`, matching the existing store pattern; files held as `File` + object URL in memory.
- Reuse `table-shell`, `PageHeader`, `StatusBadge`, and the existing sheet/drawer patterns; every new route gets its own `head()` metadata.
