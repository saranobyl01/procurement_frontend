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

// ---- Reports ----

export interface SpendByMonthPoint {
  month: string;
  spend: number;
}

export interface SpendBySupplierPoint {
  supplierId: string;
  supplierName: string;
  spend: number;
}

export interface SpendByCategoryPoint {
  category: string;
  spend: number;
}

export interface SpendAnalysis {
  totalSpend: number;
  avgMonthlySpend: number;
  largestPo: { reference: string; supplierName: string; total: number; currency: string } | null;
  byMonth: SpendByMonthPoint[];
  bySupplier: SpendBySupplierPoint[];
  byCategory: SpendByCategoryPoint[];
}

export interface SupplierScorecardRow {
  supplierId: string;
  supplierName: string;
  category: string;
  rating: number;
  onTimeRate: number;
  openOrders: number;
  totalSpend: number;
  responseCount: number;
  status: Supplier["status"];
}

export interface RfqSavingsRow {
  rfqId: string;
  rfqReference: string;
  title: string;
  targetTotal: number;
  awardedTotal: number;
  savings: number;
  savingsPct: number;
  currency: string;
}

export interface SourcingAnalytics {
  funnel: { stage: string; count: number }[];
  responseRate: number;
  avgSourcingWindowDays: number;
  totalSavings: number;
  savings: RfqSavingsRow[];
}

export interface InventoryValuationByCategory {
  category: string;
  value: number;
}

export interface LowStockAlert {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  reorderPoint: number;
  reorderQuantity: number;
  unit: string;
  status: InventoryItem["status"];
}

export interface InventoryValuation {
  totalValue: number;
  byCategory: InventoryValuationByCategory[];
  statusCounts: { status: string; count: number }[];
  lowStockCount: number;
  lowStock: LowStockAlert[];
}
// ---- Documents ----

export type DocumentType = "contract" | "certificate" | "invoice" | "packing_list" | "quote" | "other";

export const DOCUMENT_TYPES: DocumentType[] = [
  "contract",
  "certificate",
  "invoice",
  "packing_list",
  "quote",
  "other",
];

export type DocumentLinkType = "supplier" | "rfq" | "purchase_order" | "shipment" | "none";

export interface DocumentVersion {
  version: number;
  uploadedAt: string;
  uploadedBy: string;
  note: string;
}

export interface DocumentRecord {
  id: string;
  name: string;
  type: DocumentType;
  linkType: DocumentLinkType;
  linkId?: string;
  linkLabel?: string;
  supplierId?: string;
  owner: string;
  sizeKb: number;
  uploadedAt: string;
  expiresAt?: string;
  url?: string;
  versions: DocumentVersion[];
}

export interface DocumentQuery {
  search?: string;
  type?: DocumentType | "all";
  linkType?: DocumentLinkType | "all";
  supplierId?: string;
}

export interface DocumentUploadInput {
  name: string;
  type: DocumentType;
  linkType: DocumentLinkType;
  linkId?: string;
  linkLabel?: string;
  supplierId?: string;
  sizeKb: number;
  expiresAt?: string;
  url?: string;
  owner: string;
}

// ---- AI (simulated, generated from workspace data) ----

export interface AiReference {
  label: string;
  sub?: string;
  href: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  refs?: AiReference[];
}

export type EmailPurpose =
  | "rfq_invitation"
  | "quote_chaser"
  | "negotiation"
  | "order_confirmation"
  | "delay_enquiry"
  | "thank_you";

export const EMAIL_PURPOSES: { value: EmailPurpose; label: string }[] = [
  { value: "rfq_invitation", label: "RFQ invitation" },
  { value: "quote_chaser", label: "Quote chaser" },
  { value: "negotiation", label: "Price negotiation" },
  { value: "order_confirmation", label: "Order confirmation" },
  { value: "delay_enquiry", label: "Delay enquiry" },
  { value: "thank_you", label: "Thank you" },
];

export type EmailTone = "formal" | "direct" | "warm";

export interface EmailDraftInput {
  supplierId: string;
  purpose: EmailPurpose;
  tone: EmailTone;
  instructions?: string;
  rfqId?: string;
  purchaseOrderId?: string;
  senderName?: string;
}

export interface EmailDraft {
  subject: string;
  body: string;
  generatedAt: string;
}

export interface QuoteAnalysisRow {
  supplierId: string;
  supplierName: string;
  unitPrice: number;
  totalPrice: number;
  leadTimeDays: number;
  rating: number;
  onTimeRate: number;
  score: number;
  note: string;
}

export interface QuoteAnalysis {
  rfqId: string;
  rfqReference: string;
  currency: string;
  ranked: QuoteAnalysisRow[];
  recommendedSupplierId: string;
  recommendation: string;
  insights: string[];
  nextStep: string;
  targetTotal: number;
  bestTotal: number;
  priceSpreadPct: number;
  generatedAt: string;
}

export interface ProcurementSummarySection {
  title: string;
  body: string;
  href?: string;
  linkLabel?: string;
  tone?: "neutral" | "positive" | "warning";
}

export interface ProcurementSummary {
  generatedAt: string;
  headline: string;
  sections: ProcurementSummarySection[];
}
