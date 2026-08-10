export type Role = "buyer" | "supplier" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  company: string;
  avatarInitials: string;
}

export interface Supplier {
  id: string;
  name: string;
  category: string;
  country: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  status: "active" | "pending" | "inactive";
  rating: number;
  favorite: boolean;
  onTimeRate: number;
  openOrders: number;
  createdAt: string;
}

export type RfqStatus = "draft" | "sent" | "viewed" | "responded" | "closed";

export const RFQ_STATUSES: RfqStatus[] = ["draft", "sent", "viewed", "responded", "closed"];

export interface RfqFormData {
  title: string;
  category: string;
  currency: string;
  deliveryTerms: string;
  dueDate: string;
  notes: string;
  items: RfqLineItem[];
  supplierIds: string[];
  status: RfqStatus;
}



export interface RfqLineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  targetPrice: number;
}

export interface RfqResponse {
  supplierId: string;
  supplierName: string;
  unitPrice: number;
  totalPrice: number;
  leadTimeDays: number;
  incoterm: string;
  validUntil: string;
  notes: string;
}

export interface Rfq {
  id: string;
  reference: string;
  title: string;
  category: string;
  status: RfqStatus;
  supplierIds: string[];
  dueDate: string;
  createdAt: string;
  currency: string;
  deliveryTerms: string;
  notes: string;
  items: RfqLineItem[];
  responses: RfqResponse[];
}

export interface ActivityEntry {
  id: string;
  type: "rfq" | "order" | "shipment" | "supplier" | "document" | "quotation";
  message: string;
  actor: string;
  timestamp: string;
}

export type QuotationStatus = "pending" | "awarded" | "rejected";

export const QUOTATION_STATUSES: QuotationStatus[] = ["pending", "awarded", "rejected"];

export interface QuotationLineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}

export interface Quotation {
  id: string;
  reference: string;
  rfqId: string;
  rfqReference: string;
  supplierId: string;
  supplierName: string;
  status: QuotationStatus;
  currency: string;
  incoterm: string;
  leadTimeDays: number;
  validUntil: string;
  totalPrice: number;
  notes: string;
  items: QuotationLineItem[];
  createdAt: string;
  awardedAt?: string;
}

export type PoStatus = "draft" | "sent" | "confirmed" | "in_production" | "shipped" | "delivered" | "cancelled";

export const PO_STATUSES: PoStatus[] = [
  "draft",
  "sent",
  "confirmed",
  "in_production",
  "shipped",
  "delivered",
  "cancelled",
];

export interface PurchaseOrderLineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}

export interface PurchaseOrder {
  id: string;
  reference: string;
  quotationId?: string;
  supplierId: string;
  supplierName: string;
  status: PoStatus;
  currency: string;
  incoterm: string;
  orderDate: string;
  expectedDelivery: string;
  totalPrice: number;
  notes: string;
  items: PurchaseOrderLineItem[];
  history: { status: PoStatus; timestamp: string; note: string }[];
  createdAt: string;
}

export type ShipmentStatus =
  | "booked"
  | "picked_up"
  | "in_transit"
  | "customs"
  | "out_for_delivery"
  | "delivered"
  | "exception";

export const SHIPMENT_STATUSES: ShipmentStatus[] = [
  "booked",
  "picked_up",
  "in_transit",
  "customs",
  "out_for_delivery",
  "delivered",
  "exception",
];

export interface ShipmentMilestone {
  status: ShipmentStatus;
  timestamp: string;
  location: string;
  note?: string | undefined;
}

export interface Shipment {
  id: string;
  reference: string;
  purchaseOrderId: string;
  purchaseOrderReference: string;
  supplierId: string;
  supplierName: string;
  carrier: string;
  trackingNumber: string;
  origin: string;
  destination: string;
  status: ShipmentStatus;
  scheduledPickup: string;
  estimatedDelivery: string;
  items: { description: string; quantity: number; unit: string }[];
  milestones: ShipmentMilestone[];
  createdAt: string;
}

export type InventoryStatus = "in_stock" | "low_stock" | "out_of_stock" | "discontinued";

export const INVENTORY_STATUSES: InventoryStatus[] = ["in_stock", "low_stock", "out_of_stock", "discontinued"];

export interface InventoryHistoryEntry {
  type: "receipt" | "adjustment" | "write_off" | "initial";
  quantity: number;
  timestamp: string;
  note: string;
  reference?: string | undefined;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  reserved: number;
  available: number;
  reorderPoint: number;
  reorderQuantity: number;
  unit: string;
  unitCost: number;
  location: string;
  status: InventoryStatus;
  supplierId?: string;
  supplierName?: string;
  history: InventoryHistoryEntry[];
  updatedAt: string;
}


export interface DashboardSummary {
  activeSuppliers: number;
  pendingRfqs: number;
  openOrders: number;
  shipmentsInTransit: number;
  spendByMonth: { month: string; spend: number }[];
  rfqFunnel: { stage: string; count: number }[];
  orderStatus: { status: string; count: number }[];
  activity: ActivityEntry[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}