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
  type: "rfq" | "order" | "shipment" | "supplier" | "document";
  message: string;
  actor: string;
  timestamp: string;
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