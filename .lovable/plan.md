# Heath & Keane Procurement Platform — Phase 4

## Goal
Complete the operational execution layer with **Shipment Tracking** and **Inventory Management**, so the buyer can follow orders from confirmation through to receipt and stock availability.

## Scope

### 1. Shipments
- **Shipment list** at `/shipments` with filters for status, carrier, and PO reference.
- **Shipment detail** at `/shipments/$id` showing a timeline of milestones and a map-friendly location log.
- **Create shipment** from an issued PO (`/shipments/new?purchaseOrderId=...`) auto-linking the PO line items and supplier.
- **Update milestone** action on the detail page to record checkpoints: `booked`, `picked_up`, `in_transit`, `customs`, `out_for_delivery`, `delivered`.
- Mock API additions: `listShipments`, `getShipment`, `createShipment`, `updateShipmentStatus`.

### 2. Inventory
- **Inventory list** at `/inventory` with stock levels, reorder points, and stock status badges.
- **Inventory detail** at `/inventory/$id` showing stock history and a restock action.
- **Receipt from PO / shipment** to increase stock when a shipment is delivered.
- **Adjust stock** manual action for corrections and write-offs.
- Mock API additions: `listInventory`, `getInventoryItem`, `adjustInventory`, `receiptFromPo`.

### 3. Dashboard integration
- Update the buyer dashboard to pull real shipment-in-transit and inventory counts from the new mock data instead of hardcoded values.
- Add recent shipments and low-stock items to the activity feed.

### 4. UI additions
- A new `StatusBadge` mapping for shipment and inventory states.
- A `Timeline` component for shipment and PO milestone visualisation.
- Loading skeletons and empty states for both modules.

## Out of scope
- Documents, AI Assistant, Reports, Settings, Supplier Portal, Subscription, Notifications — these remain placeholder routes and will be built in later phases.
- Real map rendering; shipment locations will be a text log ready for a map integration later.

## Deliverable
A navigable, fully interactive end-to-end flow: **RFQ → Quotation → Purchase Order → Shipment → Inventory receipt**, all backed by the mock API layer and ready for the FastAPI cutover.
