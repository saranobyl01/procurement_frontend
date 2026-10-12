import { ApiError } from "@/lib/api-client";
import type {
  ActivityEntry,
  DocumentQuery,
  DocumentRecord,
  DocumentUploadInput,
  DashboardSummary,
  InventoryItem,
  InventoryValuation,
  InventoryValuationByCategory,
  LowStockAlert,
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
  RfqSavingsRow,
  Shipment,
  ShipmentMilestone,
  ShipmentStatus,
  SpendAnalysis,
  SpendByCategoryPoint,
  SpendBySupplierPoint,
  Supplier,
  SupplierScorecardRow,
  SourcingAnalytics,
  User,
} from "@/types";
import {
  activity,
  documents as seedDocuments,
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
let documentStore: DocumentRecord[] = seedDocuments.map((d) => ({ ...d }));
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

export interface SearchIndex {
  suppliers: Supplier[];
  rfqs: Rfq[];
  quotations: Quotation[];
  purchaseOrders: PurchaseOrder[];
  shipments: Shipment[];
  inventory: InventoryItem[];
}

export const mockApi = {
  async getSearchIndex(): Promise<SearchIndex> {
    await latency(120);
    return {
      suppliers: [...supplierStore],
      rfqs: [...rfqStore],
      quotations: [...quotationStore],
      purchaseOrders: [...purchaseOrderStore],
      shipments: [...shipmentStore],
      inventory: [...inventoryStore],
    };
  },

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
    const shipmentsInTransit = shipmentStore.filter(
      (s) =>
        s.status === "booked" ||
        s.status === "picked_up" ||
        s.status === "in_transit" ||
        s.status === "customs" ||
        s.status === "out_for_delivery",
    ).length;
    const openOrders = purchaseOrderStore.filter(
      (po) => po.status === "confirmed" || po.status === "in_production" || po.status === "shipped",
    ).length;
    return {
      activeSuppliers: supplierStore.filter((s) => s.status === "active").length,
      pendingRfqs: rfqStore.filter((r) => r.status === "sent" || r.status === "viewed").length,
      openOrders,
      shipmentsInTransit,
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

  async listShipments(query: { search?: string; status?: ShipmentStatus | "all"; purchaseOrderId?: string } = {}): Promise<Shipment[]> {
    await latency();
    const term = (query.search ?? "").trim().toLowerCase();
    return shipmentStore.filter((s) => {
      if (term && ![s.reference, s.carrier, s.trackingNumber, s.purchaseOrderReference, s.supplierName].some((v) => v.toLowerCase().includes(term)))
        return false;
      if (query.status && query.status !== "all" && s.status !== query.status) return false;
      if (query.purchaseOrderId && s.purchaseOrderId !== query.purchaseOrderId) return false;
      return true;
    });
  },

  async getShipment(id: string): Promise<Shipment> {
    await latency(240);
    const found = shipmentStore.find((s) => s.id === id);
    if (!found) throw new ApiError("Shipment not found.", 404);
    return found;
  },

  async createShipment(input: Omit<Shipment, "id" | "reference" | "createdAt" | "milestones">): Promise<Shipment> {
    await latency(600);
    const seq = 104 + shipmentStore.length;
    const now = new Date().toISOString();
    const shipment: Shipment = {
      ...input,
      id: `shp-${7000 + shipmentStore.length + 1}`,
      reference: `SHP-2026-${String(seq).padStart(4, "0")}`,
      milestones: [{ status: "booked", timestamp: now, location: input.origin, note: "Shipment booked" }],
      createdAt: now.slice(0, 10),
    };
    shipmentStore = [shipment, ...shipmentStore];
    pushActivity("shipment", `${shipment.reference} booked for ${shipment.purchaseOrderReference}`, "Amelia Hart");
    return shipment;
  },

  async updateShipmentStatus(
    id: string,
    status: ShipmentStatus,
    milestone: Omit<ShipmentMilestone, "status" | "timestamp">,
  ): Promise<Shipment> {
    await latency(400);
    const index = shipmentStore.findIndex((s) => s.id === id);
    if (index === -1) throw new ApiError("Shipment not found.", 404);
    const current = shipmentStore[index]!;
    const next: Shipment = {
      ...current,
      status,
      milestones: [...current.milestones, { status, timestamp: new Date().toISOString(), ...milestone }],
    };
    shipmentStore[index] = next;
    pushActivity("shipment", `${next.reference} marked as ${status.replace(/_/g, " ")} at ${milestone.location}`, "Amelia Hart");
    return next;
  },

  async deleteShipment(id: string): Promise<void> {
    await latency(400);
    const shipment = shipmentStore.find((s) => s.id === id);
    shipmentStore = shipmentStore.filter((s) => s.id !== id);
    if (shipment) pushActivity("shipment", `${shipment.reference} deleted`, "Amelia Hart");
  },

  async listInventory(query: { search?: string; status?: InventoryItem["status"] | "all"; category?: string; supplierId?: string } = {}): Promise<InventoryItem[]> {
    await latency();
    const term = (query.search ?? "").trim().toLowerCase();
    return inventoryStore.filter((item) => {
      if (term && ![item.sku, item.name, item.category, item.location].some((v) => v.toLowerCase().includes(term))) return false;
      if (query.status && query.status !== "all" && item.status !== query.status) return false;
      if (query.category && query.category !== "all" && item.category !== query.category) return false;
      if (query.supplierId && item.supplierId !== query.supplierId) return false;
      return true;
    });
  },

  async getInventoryItem(id: string): Promise<InventoryItem> {
    await latency(240);
    const found = inventoryStore.find((i) => i.id === id);
    if (!found) throw new ApiError("Inventory item not found.", 404);
    return found;
  },

  async adjustInventory(id: string, delta: number, note: string, reference?: string): Promise<InventoryItem> {
    await latency(400);
    const index = inventoryStore.findIndex((i) => i.id === id);
    if (index === -1) throw new ApiError("Inventory item not found.", 404);
    const current = inventoryStore[index]!;
    const nextQuantity = Math.max(0, current.quantity + delta);
    const nextAvailable = Math.max(0, nextQuantity - current.reserved);
    let status: InventoryItem["status"] = current.status;
    if (nextQuantity === 0) status = "out_of_stock";
    else if (nextQuantity <= current.reorderPoint) status = "low_stock";
    else status = "in_stock";
    const next: InventoryItem = {
      ...current,
      quantity: nextQuantity,
      available: nextAvailable,
      status,
      history: [
        ...current.history,
        {
          type: delta >= 0 ? "receipt" : "write_off",
          quantity: delta,
          timestamp: new Date().toISOString(),
          note,
          reference,
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    inventoryStore[index] = next;
    pushActivity("order", `${current.sku} adjusted by ${delta} (${next.status.replace("_", " ")})`, "Amelia Hart");
    return next;
  },

  async receiptFromPurchaseOrder(purchaseOrderId: string): Promise<InventoryItem[]> {
    await latency(600);
    const po = purchaseOrderStore.find((p) => p.id === purchaseOrderId);
    if (!po) throw new ApiError("Purchase order not found.", 404);
    const updated: InventoryItem[] = [];
    for (const poItem of po.items) {
      const existingIndex = inventoryStore.findIndex((i) => i.name.toLowerCase() === poItem.description.toLowerCase());
      if (existingIndex !== -1) {
        const existing = inventoryStore[existingIndex]!;
        const nextQuantity = existing.quantity + poItem.quantity;
        const nextAvailable = nextQuantity - existing.reserved;
        let status: InventoryItem["status"] = "in_stock";
        if (nextQuantity === 0) status = "out_of_stock";
        else if (nextQuantity <= existing.reorderPoint) status = "low_stock";
        const next: InventoryItem = {
          ...existing,
          quantity: nextQuantity,
          available: nextAvailable,
          status,
          history: [
            ...existing.history,
            { type: "receipt", quantity: poItem.quantity, timestamp: new Date().toISOString(), note: `Receipt from ${po.reference}`, reference: po.reference },
          ],
          updatedAt: new Date().toISOString(),
        };
        inventoryStore[existingIndex] = next;
        updated.push(next);
      } else {
        const newItem: InventoryItem = {
          id: `inv-${8000 + inventoryStore.length + 1}`,
          sku: `NEW-${poItem.id.toUpperCase().slice(0, 8)}`,
          name: poItem.description,
          category: "Uncategorised",
          quantity: poItem.quantity,
          reserved: 0,
          available: poItem.quantity,
          reorderPoint: 0,
          reorderQuantity: poItem.quantity,
          unit: poItem.unit,
          unitCost: poItem.unitPrice,
          location: "Receiving",
          status: "in_stock",
          supplierId: po.supplierId,
          supplierName: po.supplierName,
          history: [{ type: "receipt", quantity: poItem.quantity, timestamp: new Date().toISOString(), note: `Receipt from ${po.reference}`, reference: po.reference }],
          updatedAt: new Date().toISOString(),
        };
        inventoryStore = [newItem, ...inventoryStore];
        updated.push(newItem);
      }
    }
    pushActivity("order", `Inventory received from ${po.reference}`, "Amelia Hart");
    return updated;
  },

  async getSpendAnalysis(): Promise<SpendAnalysis> {
    await latency();
    const totalSpend = spendByMonth.reduce((sum, m) => sum + m.spend, 0) * 1000;
    const avgMonthlySpend = spendByMonth.length ? totalSpend / spendByMonth.length : 0;

    const largestPo = purchaseOrderStore.length
      ? [...purchaseOrderStore]
          .filter((po) => po.status !== "cancelled")
          .sort((a, b) => b.totalPrice - a.totalPrice)[0]
      : null;

    const bySupplierMap = new Map<string, SpendBySupplierPoint>();
    for (const po of purchaseOrderStore) {
      if (po.status === "cancelled") continue;
      const existing = bySupplierMap.get(po.supplierId) ?? {
        supplierId: po.supplierId,
        supplierName: po.supplierName,
        spend: 0,
      };
      existing.spend += po.totalPrice;
      bySupplierMap.set(po.supplierId, existing);
    }
    const bySupplier = [...bySupplierMap.values()].sort((a, b) => b.spend - a.spend).slice(0, 10);

    const byCategoryMap = new Map<string, SpendByCategoryPoint>();
    for (const po of purchaseOrderStore) {
      if (po.status === "cancelled") continue;
      const supplier = supplierStore.find((s) => s.id === po.supplierId);
      const category = supplier?.category ?? "Uncategorised";
      const existing = byCategoryMap.get(category) ?? { category, spend: 0 };
      existing.spend += po.totalPrice;
      byCategoryMap.set(category, existing);
    }
    const byCategory = [...byCategoryMap.values()].sort((a, b) => b.spend - a.spend);

    return {
      totalSpend,
      avgMonthlySpend,
      largestPo: largestPo
        ? { reference: largestPo.reference, supplierName: largestPo.supplierName, total: largestPo.totalPrice, currency: largestPo.currency }
        : null,
      byMonth: spendByMonth.map((m) => ({ month: m.month, spend: m.spend })),
      bySupplier,
      byCategory,
    };
  },

  async getSupplierScorecard(): Promise<SupplierScorecardRow[]> {
    await latency();
    const spendBySupplier = new Map<string, number>();
    for (const po of purchaseOrderStore) {
      if (po.status === "cancelled") continue;
      spendBySupplier.set(po.supplierId, (spendBySupplier.get(po.supplierId) ?? 0) + po.totalPrice);
    }
    const responseCountBySupplier = new Map<string, number>();
    for (const rfq of rfqStore) {
      for (const response of rfq.responses) {
        responseCountBySupplier.set(response.supplierId, (responseCountBySupplier.get(response.supplierId) ?? 0) + 1);
      }
    }
    return supplierStore
      .map((s) => ({
        supplierId: s.id,
        supplierName: s.name,
        category: s.category,
        rating: s.rating,
        onTimeRate: s.onTimeRate,
        openOrders: s.openOrders,
        totalSpend: spendBySupplier.get(s.id) ?? 0,
        responseCount: responseCountBySupplier.get(s.id) ?? 0,
        status: s.status,
      }))
      .sort((a, b) => b.totalSpend - a.totalSpend);
  },

  async getSourcingAnalytics(): Promise<SourcingAnalytics> {
    await latency();
    const funnel = (["draft", "sent", "viewed", "responded", "closed"] as RfqStatus[]).map((stage) => ({
      stage: stage.charAt(0).toUpperCase() + stage.slice(1),
      count: rfqStore.filter((r) => r.status === stage).length,
    }));

    let totalInvited = 0;
    let totalResponses = 0;
    for (const rfq of rfqStore) {
      totalInvited += rfq.supplierIds.length;
      totalResponses += rfq.responses.length;
    }
    const responseRate = totalInvited ? (totalResponses / totalInvited) * 100 : 0;

    let windowSum = 0;
    let windowCount = 0;
    for (const rfq of rfqStore) {
      const created = new Date(rfq.createdAt).getTime();
      const due = new Date(rfq.dueDate).getTime();
      if (Number.isFinite(created) && Number.isFinite(due) && due >= created) {
        windowSum += (due - created) / (1000 * 60 * 60 * 24);
        windowCount += 1;
      }
    }
    const avgSourcingWindowDays = windowCount ? windowSum / windowCount : 0;

    const savings: RfqSavingsRow[] = [];
    for (const rfq of rfqStore) {
      const awarded = quotationStore.find((q) => q.rfqId === rfq.id && q.status === "awarded");
      if (!awarded) continue;
      const targetTotal = rfq.items.reduce((sum, item) => sum + item.quantity * item.targetPrice, 0);
      const awardedTotal = awarded.totalPrice;
      const savingsAmount = targetTotal - awardedTotal;
      savings.push({
        rfqId: rfq.id,
        rfqReference: rfq.reference,
        title: rfq.title,
        targetTotal,
        awardedTotal,
        savings: savingsAmount,
        savingsPct: targetTotal ? (savingsAmount / targetTotal) * 100 : 0,
        currency: rfq.currency,
      });
    }
    const totalSavings = savings.reduce((sum, row) => sum + row.savings, 0);

    return { funnel, responseRate, avgSourcingWindowDays, totalSavings, savings };
  },

  async getInventoryValuation(): Promise<InventoryValuation> {
    await latency();
    const totalValue = inventoryStore.reduce((sum, item) => sum + item.quantity * item.unitCost, 0);

    const categoryMap = new Map<string, InventoryValuationByCategory>();
    for (const item of inventoryStore) {
      const existing = categoryMap.get(item.category) ?? { category: item.category, value: 0 };
      existing.value += item.quantity * item.unitCost;
      categoryMap.set(item.category, existing);
    }
    const byCategory = [...categoryMap.values()].sort((a, b) => b.value - a.value);

    const statusKeys = ["in_stock", "low_stock", "out_of_stock", "discontinued"] as const;
    const statusCounts = statusKeys.map((status) => ({
      status,
      count: inventoryStore.filter((i) => i.status === status).length,
    }));

    const lowStock: LowStockAlert[] = inventoryStore
      .filter((i) => i.status === "low_stock" || i.status === "out_of_stock")
      .map((i) => ({
        id: i.id,
        sku: i.sku,
        name: i.name,
        quantity: i.quantity,
        reorderPoint: i.reorderPoint,
        reorderQuantity: i.reorderQuantity,
        unit: i.unit,
        status: i.status,
      }));

    return { totalValue, byCategory, statusCounts, lowStockCount: lowStock.length, lowStock };
  },

  async listDocuments(query: DocumentQuery = {}): Promise<DocumentRecord[]> {
    await latency();
    const search = query.search?.trim().toLowerCase() ?? "";
    return documentStore
      .filter((doc) => {
        if (query.supplierId && doc.supplierId !== query.supplierId) return false;
        if (query.type && query.type !== "all" && doc.type !== query.type) return false;
        if (query.linkType && query.linkType !== "all" && doc.linkType !== query.linkType) return false;
        if (!search) return true;
        return (
          doc.name.toLowerCase().includes(search) ||
          (doc.linkLabel ?? "").toLowerCase().includes(search) ||
          doc.owner.toLowerCase().includes(search)
        );
      })
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  },

  async listDocumentsFor(linkType: DocumentRecord["linkType"], linkId: string): Promise<DocumentRecord[]> {
    await latency(200);
    return documentStore
      .filter((doc) => doc.linkType === linkType && doc.linkId === linkId)
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  },

  async uploadDocument(input: DocumentUploadInput): Promise<DocumentRecord> {
    await latency(420);
    const now = new Date().toISOString();
    const doc: DocumentRecord = {
      id: `doc-${9000 + documentStore.length + 1}-${Date.now()}`,
      name: input.name,
      type: input.type,
      linkType: input.linkType,
      ...(input.linkId ? { linkId: input.linkId } : {}),
      ...(input.linkLabel ? { linkLabel: input.linkLabel } : {}),
      ...(input.supplierId ? { supplierId: input.supplierId } : {}),
      owner: input.owner,
      sizeKb: input.sizeKb,
      uploadedAt: now,
      ...(input.expiresAt ? { expiresAt: input.expiresAt } : {}),
      ...(input.url ? { url: input.url } : {}),
      versions: [{ version: 1, uploadedAt: now, uploadedBy: input.owner, note: "Initial upload" }],
    };
    documentStore = [doc, ...documentStore];
    pushActivity("document", `${input.name} uploaded`, input.owner);
    return doc;
  },

  async deleteDocument(id: string): Promise<void> {
    await latency(240);
    const doc = documentStore.find((d) => d.id === id);
    if (!doc) throw new ApiError("Document not found", 404);
    documentStore = documentStore.filter((d) => d.id !== id);
    pushActivity("document", `${doc.name} deleted`, "Amelia Hart");
  },

  async getSupplierByEmail(email: string): Promise<Supplier | null> {
    await latency(180);
    const normalised = email.trim().toLowerCase();
    return (
      supplierStore.find((s) => s.contactEmail.toLowerCase() === normalised) ??
      supplierStore[0] ??
      null
    );
  },

  async listSupplierRfqs(supplierId: string): Promise<Rfq[]> {
    await latency();
    return rfqStore.filter((r) => r.supplierIds.includes(supplierId) && r.status !== "draft");
  },

  async listSupplierQuotations(supplierId: string): Promise<Quotation[]> {
    await latency();
    return quotationStore.filter((q) => q.supplierId === supplierId);
  },

  async listSupplierPurchaseOrders(supplierId: string): Promise<PurchaseOrder[]> {
    await latency();
    return purchaseOrderStore.filter((po) => po.supplierId === supplierId);
  },

};

