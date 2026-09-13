import type { DocumentLinkType, DocumentRecord, DocumentType } from "@/types";

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  contract: "Contract",
  certificate: "Certificate",
  invoice: "Invoice",
  packing_list: "Packing list",
  quote: "Quote",
  other: "Other",
};

export const DOCUMENT_LINK_LABELS: Record<DocumentLinkType, string> = {
  supplier: "Supplier",
  rfq: "RFQ",
  purchase_order: "Purchase order",
  shipment: "Shipment",
  none: "Unlinked",
};

export function formatSize(sizeKb: number): string {
  if (sizeKb >= 1024) return `${(sizeKb / 1024).toFixed(1)} MB`;
  return `${Math.round(sizeKb)} KB`;
}

export function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IE", { day: "2-digit", month: "short", year: "numeric" });
}

export type ExpiryState = "none" | "valid" | "expiring" | "expired";

export function expiryState(doc: DocumentRecord, now = new Date()): ExpiryState {
  if (!doc.expiresAt) return "none";
  const expires = new Date(doc.expiresAt).getTime();
  if (Number.isNaN(expires)) return "none";
  const days = (expires - now.getTime()) / (1000 * 60 * 60 * 24);
  if (days < 0) return "expired";
  if (days <= 60) return "expiring";
  return "valid";
}
