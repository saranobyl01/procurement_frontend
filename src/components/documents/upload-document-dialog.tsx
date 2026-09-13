import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { UploadCloud } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mockApi } from "@/mocks/api";
import { useAuthStore } from "@/stores/auth-store";
import { DOCUMENT_TYPE_LABELS } from "./document-utils";
import { DOCUMENT_TYPES, type DocumentLinkType, type DocumentType } from "@/types";

export interface UploadContext {
  linkType: DocumentLinkType;
  linkId?: string;
  linkLabel?: string;
  supplierId?: string;
}

export function UploadDocumentDialog({
  open,
  onOpenChange,
  context,
  lockContext = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  context?: UploadContext;
  lockContext?: boolean;
}) {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [type, setType] = useState<DocumentType>("contract");
  const [linkType, setLinkType] = useState<DocumentLinkType>(context?.linkType ?? "none");
  const [linkId, setLinkId] = useState<string>(context?.linkId ?? "");
  const [expiresAt, setExpiresAt] = useState("");

  const suppliers = useQuery({
    queryKey: ["documents", "link-options", "suppliers"],
    queryFn: () => mockApi.listSuppliers({ pageSize: 100 }),
    enabled: open && !lockContext && linkType === "supplier",
  });
  const rfqs = useQuery({
    queryKey: ["documents", "link-options", "rfqs"],
    queryFn: () => mockApi.listRfqs({}),
    enabled: open && !lockContext && linkType === "rfq",
  });
  const orders = useQuery({
    queryKey: ["documents", "link-options", "orders"],
    queryFn: () => mockApi.listPurchaseOrders({}),
    enabled: open && !lockContext && linkType === "purchase_order",
  });
  const shipments = useQuery({
    queryKey: ["documents", "link-options", "shipments"],
    queryFn: () => mockApi.listShipments({}),
    enabled: open && !lockContext && linkType === "shipment",
  });

  const linkOptions = useMemo<{ id: string; label: string; supplierId?: string }[]>(() => {
    if (linkType === "supplier")
      return (suppliers.data?.items ?? []).map((s) => ({ id: s.id, label: s.name, supplierId: s.id }));
    if (linkType === "rfq")
      return (rfqs.data ?? []).map((r) => ({ id: r.id, label: `${r.reference} — ${r.title}` }));
    if (linkType === "purchase_order")
      return (orders.data ?? []).map((po) => ({
        id: po.id,
        label: `${po.reference} — ${po.supplierName}`,
        supplierId: po.supplierId,
      }));
    if (linkType === "shipment")
      return (shipments.data ?? []).map((s) => ({
        id: s.id,
        label: `${s.reference} — ${s.supplierName}`,
        supplierId: s.supplierId,
      }));
    return [];
  }, [linkType, suppliers.data, rfqs.data, orders.data, shipments.data]);

  function reset() {
    setFile(null);
    setType("contract");
    setExpiresAt("");
    setLinkType(context?.linkType ?? "none");
    setLinkId(context?.linkId ?? "");
  }

  const upload = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Choose a file first.");
      const selected = linkOptions.find((o) => o.id === linkId);
      return mockApi.uploadDocument({
        name: file.name,
        type,
        linkType,
        ...(linkId ? { linkId } : {}),
        ...(lockContext
          ? context?.linkLabel
            ? { linkLabel: context.linkLabel }
            : {}
          : selected
            ? { linkLabel: selected.label }
            : {}),
        ...(lockContext
          ? context?.supplierId
            ? { supplierId: context.supplierId }
            : {}
          : selected?.supplierId
            ? { supplierId: selected.supplierId }
            : {}),
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        ...(expiresAt ? { expiresAt } : {}),
        url: URL.createObjectURL(file),
        owner: user?.name ?? "Amelia Hart",
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document uploaded");
      reset();
      onOpenChange(false);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload document</DialogTitle>
          <DialogDescription>
            Files stay in this browser session until the API is connected.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const dropped = e.dataTransfer.files?.[0];
              if (dropped) setFile(dropped);
            }}
            className={`flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-6 py-8 text-center transition-colors ${
              dragging ? "border-gold bg-gold/5" : "border-border bg-muted/40"
            }`}
          >
            <UploadCloud className="h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
            <p className="text-sm text-muted-foreground">
              {file ? file.name : "Drag a file here, or choose one"}
            </p>
            <Input
              type="file"
              className="max-w-xs"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Document type</Label>
              <Select value={type} onValueChange={(v) => setType(v as DocumentType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DOCUMENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {DOCUMENT_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiry">Expiry date (optional)</Label>
              <Input
                id="expiry"
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
            </div>
          </div>

          {lockContext ? (
            <p className="text-xs text-muted-foreground">
              Linked to {context?.linkLabel ?? "this record"}.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Link to</Label>
                <Select
                  value={linkType}
                  onValueChange={(v) => {
                    setLinkType(v as DocumentLinkType);
                    setLinkId("");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No link</SelectItem>
                    <SelectItem value="supplier">Supplier</SelectItem>
                    <SelectItem value="rfq">RFQ</SelectItem>
                    <SelectItem value="purchase_order">Purchase order</SelectItem>
                    <SelectItem value="shipment">Shipment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {linkType !== "none" ? (
                <div className="space-y-2">
                  <Label>Record</Label>
                  <Select value={linkId} onValueChange={setLinkId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select record" />
                    </SelectTrigger>
                    <SelectContent>
                      {linkOptions.map((option) => (
                        <SelectItem key={option.id} value={option.id}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={!file || upload.isPending} onClick={() => upload.mutate()}>
            {upload.isPending ? "Uploading…" : "Upload"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
