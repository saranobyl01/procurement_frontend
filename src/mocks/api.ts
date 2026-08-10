import { ApiError } from "@/lib/api-client";
import type {
  ActivityEntry,
  DashboardSummary,
  InventoryItem,
  Paginated,
  PoStatus,
  PurchaseOrder,
  PurchaseOrderLineItem,
  Quotation,
  QuotationLineItem,
  QuotationStatus,
  Rfq,
  RfqLineItem,
  RfqResponse,
  RfqStatus,
  Shipment,
  ShipmentMilestone,
  ShipmentStatus,
  Supplier,
  User,
} from "@/types";
import {
  activity,
  inventory as seedInventory,
  mockUsers,
  orderStatusBreakdown,
  purchaseOrders as seedPurchaseOrders,
  quotations as seedQuotations,
  rfqs as seedRfqs,
  shipments as seedShipments,
  spendByMonth,
  suppliers as seedSuppliers,
} from "./data";

const latency = (ms = 320) => new Promise((resolve) => setTimeout(resolve, ms));

let supplierStore: Supplier[] = seedSuppliers.map((s) => ({ ...s }));
let rfqStore: Rfq[] = seedRfqs.map((r) => ({ ...r }));
let quotationStore: Quotation[] = seedQuotations.map((q) => ({ ...q }));
let purchaseOrderStore: PurchaseOrder[] = seedPurchaseOrders.map((po) => ({ ...po }));
let shipmentStore: Shipment[] = seedShipments.map((s) => ({ ...s }));
let inventoryStore: InventoryItem[] = seedInventory.map((i) => ({ ...i }));
let activityLog: typeof activity = [...activity];

export interface SupplierQuery {
  search?: string;
  category?: string;
  status?: string;
  favoritesOnly?: boolean;
  sortBy?: "name" | "rating" | "onTimeRate" | "createdAt";
  sortDir?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}

export interface RfqQuery {
  search?: string;
  status?: "all" | RfqStatus;
}

function pushActivity(type: ActivityEntry["type"], message: string, actor: string) {
  activityLog.unshift({
    id: `a-${Date.now()}`,
    type,
    message,
    actor,
    timestamp: new Date().toISOString(),
  });
  activityLog = activityLog.slice(0, 50);
}

export const mockApi = {
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    await latency(600);
    if (!email.includes("@") || password.length < 6) {
      throw new ApiError("Invalid email or password.", 401);
    }
    const lower = email.toLowerCase();
    const user = lower.includes("supplier")
      ? mockUsers["supplier"]!
      : lower.includes("admin")
        ? mockUsers["admin"]!
        : mockUsers["buyer"]!;
    return { token: `mock.${btoa(lower)}.jwt`, user: { ...user, email } };
  },

  async loginAs(role: "buyer" | "supplier" | "admin"): Promise<{ token: string; user: User }> {
    await latency(400);
    const user = mockUsers[role]!;
    return { token: `mock.${role}.jwt`, user };
  },

  async requestPasswordReset(email: string): Promise<void> {
    await latency(700);
    if (!email.includes("@")) throw new ApiError("Enter a valid email address.", 400);
  },

  async resetPassword(password: string): Promise<void> {
    await latency(700);
    if (password.length < 8) throw new ApiError("Password must be at least 8 characters.", 400);
  },

  async getDashboardSummary(): Promise<DashboardSummary> {
    await latency();
    return {
      activeSuppliers: supplierStore.filter((s) => s.status === "active").length,
      pendingRfqs: rfqStore.filter((r) => r.status === "sent" || r.status === "viewed").length,
      openOrders: 27,
      shipmentsInTransit: 9,
      spendByMonth,
      rfqFunnel: (["draft", "sent", "viewed", "responded", "closed"] as RfqStatus[]).map((stage) => ({
        stage: stage.charAt(0).toUpperCase() + stage.slice(1),
        count: rfqStore.filter((r) => r.status === stage).length,
      })),
      orderStatus: orderStatusBreakdown,
      activity: activityLog,
    };
  },

  async listSuppliers(query: SupplierQuery = {}): Promise<Paginated<Supplier>> {
    await latency();
    const {
      search = "",
      category = "all",
      status = "all",
      favoritesOnly = false,
      sortBy = "name",
      sortDir = "asc",
      page = 1,
      pageSize = 8,
    } = query;

    const term = search.trim().toLowerCase();
    let rows = supplierStore.filter((s) => {
      if (term && ![s.name, s.category, s.country, s.contactName].some((v) => v.toLowerCase().includes(term)))
        return false;
      if (category !== "all" && s.category !== category) return false;
      if (status !== "all" && s.status !== status) return false;
      if (favoritesOnly && !s.favorite) return false;
      return true;
    });

    rows = [...rows].sort((a, b) => {
      const av = a[sortBy];
      const bv = b[sortBy];
      const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });

    const total = rows.length;
    const start = (page - 1) * pageSize;
    return { items: rows.slice(start, start + pageSize), total, page, pageSize };
  },

  async getSupplier(id: string): Promise<Supplier> {
    await latency(240);
    const found = supplierStore.find((s) => s.id === id);
    if (!found) throw new ApiError("Supplier not found.", 404);
    return found;
  },

  async supplierCategories(): Promise<string[]> {
    await latency(120);
    return Array.from(new Set(supplierStore.map((s) => s.category))).sort();
  },

  async createSupplier(input: Omit<Supplier, "id" | "createdAt" | "favorite" | "openOrders">): Promise<Supplier> {
    await latency(500);
    const supplier: Supplier = {
      ...input,
      id: `s-${1000 + supplierStore.length + 1}`,
      favorite: false,
      openOrders: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    supplierStore = [supplier, ...supplierStore];
    return supplier;
  },

  async updateSupplier(id: string, patch: Partial<Supplier>): Promise<Supplier> {
    await latency(450);
    const index = supplierStore.findIndex((s) => s.id === id);
    if (index === -1) throw new ApiError("Supplier not found.", 404);
    const next = { ...supplierStore[index]!, ...patch };
    supplierStore[index] = next;
    return next;
  },

  async deleteSuppliers(ids: string[]): Promise<void> {
    await latency(400);
    supplierStore = supplierStore.filter((s) => !ids.includes(s.id));
  },

  async toggleFavorite(id: string): Promise<Supplier> {
    await latency(180);
    const index = supplierStore.findIndex((s) => s.id === id);
    if (index === -1) throw new ApiError("Supplier not found.", 404);
    const next = { ...supplierStore[index]!, favorite: !supplierStore[index]!.favorite };
    supplierStore[index] = next;
    return next;
  },

  async listRfqs(query: RfqQuery = {}): Promise<Rfq[]> {
    await latency();
    const term = (query.search ?? "").trim().toLowerCase();
    return rfqStore.filter((r) => {
      if (term && ![r.title, r.reference, r.category].some((v) => v.toLowerCase().includes(term))) return false;
      if (query.status && query.status !== "all" && r.status !== query.status) return false;
      return true;
    });
  },

  async getRfq(id: string): Promise<Rfq> {
    await latency(240);
    const found = rfqStore.find((r) => r.id === id);
    if (!found) throw new ApiError("RFQ not found.", 404);
    return found;
  },

  async createRfq(input: Omit<Rfq, "id" | "reference" | "createdAt" | "responses">): Promise<Rfq> {
    await latency(600);
    const seq = 43 + rfqStore.length;
    const rfq: Rfq = {
      ...input,
      id: `r-${4000 + rfqStore.length + 1}`,
      reference: `RFQ-2026-${String(seq).padStart(4, "0")}`,
      createdAt: new Date().toISOString().slice(0, 10),
      responses: [],
    };
    rfqStore = [rfq, ...rfqStore];
    pushActivity("rfq", `${rfq.reference} created as ${rfq.status}`, "Amelia Hart");
    return rfq;
  },

  async updateRfq(id: string, patch: Partial<Rfq>): Promise<Rfq> {
    await latency(450);
    const index = rfqStore.findIndex((r) => r.id === id);
    if (index === -1) throw new ApiError("RFQ not found.", 404);
    const next = { ...rfqStore[index]!, ...patch };
    rfqStore[index] = next;
    pushActivity("rfq", `${next.reference} updated`, "Amelia Hart");
    return next;
  },

  async deleteRfq(id: string): Promise<void> {
    await latency(400);
    const rfq = rfqStore.find((r) => r.id === id);
    rfqStore = rfqStore.filter((r) => r.id !== id);
    if (rfq) pushActivity("rfq", `${rfq.reference} deleted`, "Amelia Hart");
  },

  async sendRfq(id: string): Promise<Rfq> {
    await latency(500);
    const index = rfqStore.findIndex((r) => r.id === id);
    if (index === -1) throw new ApiError("RFQ not found.", 404);
    const next = { ...rfqStore[index]!, status: "sent" as RfqStatus };
    rfqStore[index] = next;
    pushActivity("rfq", `${next.reference} sent to ${next.supplierIds.length} suppliers`, "Amelia Hart");
    return next;
  },

  async closeRfq(id: string): Promise<Rfq> {
    await latency(400);
    const index = rfqStore.findIndex((r) => r.id === id);
    if (index === -1) throw new ApiError("RFQ not found.", 404);
    const next = { ...rfqStore[index]!, status: "closed" as RfqStatus };
    rfqStore[index] = next;
    pushActivity("rfq", `${next.reference} closed`, "Amelia Hart");
    return next;
  },

  async rfqCategories(): Promise<string[]> {
    await latency(120);
    return Array.from(new Set(rfqStore.map((r) => r.category))).sort();
  },

  async listQuotations(query: { search?: string; status?: QuotationStatus | "all"; rfqId?: string } = {}): Promise<Quotation[]> {
    await latency();
    const term = (query.search ?? "").trim().toLowerCase();
    return quotationStore.filter((q) => {
      if (term && ![q.reference, q.rfqReference, q.supplierName].some((v) => v.toLowerCase().includes(term))) return false;
      if (query.status && query.status !== "all" && q.status !== query.status) return false;
      if (query.rfqId && q.rfqId !== query.rfqId) return false;
      return true;
    });
  },

  async getQuotation(id: string): Promise<Quotation> {
    await latency(240);
    const found = quotationStore.find((q) => q.id === id);
    if (!found) throw new ApiError("Quotation not found.", 404);
    return found;
  },

  async createQuotation(input: Omit<Quotation, "id" | "reference" | "createdAt">): Promise<Quotation> {
    await latency(500);
    const seq = 51 + quotationStore.length;
    const quotation: Quotation = {
      ...input,
      id: `q-${5000 + quotationStore.length + 1}`,
      reference: `Q-2026-${String(seq).padStart(4, "0")}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    quotationStore = [quotation, ...quotationStore];
    pushActivity("quotation", `${quotation.reference} created for ${quotation.rfqReference}`, "Amelia Hart");
    return quotation;
  },

  async createQuotationFromRfqResponse(rfqId: string, response: RfqResponse): Promise<Quotation> {
    await latency(500);
    const rfq = rfqStore.find((r) => r.id === rfqId);
    if (!rfq) throw new ApiError("RFQ not found.", 404);
    const items: QuotationLineItem[] = [];
    let total = 0;
    for (const item of rfq.items) {
      const unitPrice = response.unitPrice;
      const lineTotal = unitPrice * item.quantity;
      total += lineTotal;
      items.push({
        id: `qi-${Date.now()}-${item.id}`,
        description: item.description,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice,
        totalPrice: lineTotal,
      });
    }
    const seq = 51 + quotationStore.length;
    const quotation: Quotation = {
      id: `q-${5000 + quotationStore.length + 1}`,
      reference: `Q-2026-${String(seq).padStart(4, "0")}`,
      rfqId: rfq.id,
      rfqReference: rfq.reference,
      supplierId: response.supplierId,
      supplierName: response.supplierName,
      status: "pending",
      currency: rfq.currency,
      incoterm: response.incoterm,
      leadTimeDays: response.leadTimeDays,
      validUntil: response.validUntil,
      totalPrice: total,
      notes: response.notes,
      items,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    quotationStore = [quotation, ...quotationStore];
    pushActivity("quotation", `${quotation.reference} created from ${rfq.reference}`, "Amelia Hart");
    return quotation;
  },

  async awardQuotation(id: string): Promise<Quotation> {
    await latency(500);
    const index = quotationStore.findIndex((q) => q.id === id);
    if (index === -1) throw new ApiError("Quotation not found.", 404);
    const quotation = quotationStore[index]!;
    if (quotation.status !== "pending") throw new ApiError("Only pending quotations can be awarded.", 400);
    quotationStore = quotationStore.map((q) =>
      q.rfqId === quotation.rfqId && q.id !== id && q.status === "pending" ? { ...q, status: "rejected" as QuotationStatus } : q,
    );
    const awarded = { ...quotation, status: "awarded" as QuotationStatus, awardedAt: new Date().toISOString().slice(0, 10) };
    quotationStore[index] = awarded;
    const rfqIndex = rfqStore.findIndex((r) => r.id === quotation.rfqId);
    if (rfqIndex !== -1) {
      rfqStore[rfqIndex] = { ...rfqStore[rfqIndex]!, status: "closed" as RfqStatus };
    }
    pushActivity("quotation", `${awarded.reference} awarded for ${awarded.rfqReference}`, "Amelia Hart");
    return awarded;
  },

  async rejectQuotation(id: string): Promise<Quotation> {
    await latency(400);
    const index = quotationStore.findIndex((q) => q.id === id);
    if (index === -1) throw new ApiError("Quotation not found.", 404);
    const next = { ...quotationStore[index]!, status: "rejected" as QuotationStatus };
    quotationStore[index] = next;
    pushActivity("quotation", `${next.reference} rejected for ${next.rfqReference}`, "Amelia Hart");
    return next;
  },

  async deleteQuotation(id: string): Promise<void> {
    await latency(400);
    const quotation = quotationStore.find((q) => q.id === id);
    quotationStore = quotationStore.filter((q) => q.id !== id);
    if (quotation) pushActivity("quotation", `${quotation.reference} deleted`, "Amelia Hart");
  },

  async listPurchaseOrders(query: { search?: string; status?: PoStatus | "all"; supplierId?: string } = {}): Promise<PurchaseOrder[]> {
    await latency();
    const term = (query.search ?? "").trim().toLowerCase();
    return purchaseOrderStore.filter((po) => {
      if (term && ![po.reference, po.supplierName].some((v) => v.toLowerCase().includes(term))) return false;
      if (query.status && query.status !== "all" && po.status !== query.status) return false;
      if (query.supplierId && po.supplierId !== query.supplierId) return false;
      return true;
    });
  },

  async getPurchaseOrder(id: string): Promise<PurchaseOrder> {
    await latency(240);
    const found = purchaseOrderStore.find((po) => po.id === id);
    if (!found) throw new ApiError("Purchase order not found.", 404);
    return found;
  },

  async createPurchaseOrder(input: Omit<PurchaseOrder, "id" | "reference" | "createdAt" | "history">): Promise<PurchaseOrder> {
    await latency(600);
    const seq = 90 + purchaseOrderStore.length;
    const now = new Date().toISOString();
    const po: PurchaseOrder = {
      ...input,
      id: `po-${6000 + purchaseOrderStore.length + 1}`,
      reference: `PO-2026-${String(seq).padStart(4, "0")}`,
      history: [{ status: "draft", timestamp: now, note: "PO created" }],
      createdAt: now.slice(0, 10),
    };
    purchaseOrderStore = [po, ...purchaseOrderStore];
    pushActivity("order", `${po.reference} created for ${po.supplierName}`, "Amelia Hart");
    return po;
  },

  async updatePurchaseOrderStatus(id: string, status: PoStatus, note?: string): Promise<PurchaseOrder> {
    await latency(400);
    const index = purchaseOrderStore.findIndex((po) => po.id === id);
    if (index === -1) throw new ApiError("Purchase order not found.", 404);
    const current = purchaseOrderStore[index]!;
    if (current.status === "cancelled" || current.status === "delivered") {
      throw new ApiError("Cannot change status of a completed or cancelled order.", 400);
    }
    const next = {
      ...current,
      status,
      history: [...current.history, { status, timestamp: new Date().toISOString(), note: note ?? `Status changed to ${status}` }],
    };
    purchaseOrderStore[index] = next;
    pushActivity("order", `${next.reference} marked as ${status.replace(/_/g, " ")}`, "Amelia Hart");
    return next;
  },

  async deletePurchaseOrder(id: string): Promise<void> {
    await latency(400);
    const po = purchaseOrderStore.find((p) => p.id === id);
    purchaseOrderStore = purchaseOrderStore.filter((p) => p.id !== id);
    if (po) pushActivity("order", `${po.reference} deleted`, "Amelia Hart");
  },
};
