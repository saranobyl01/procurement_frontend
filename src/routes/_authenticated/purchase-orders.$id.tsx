import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mockApi } from "@/mocks/api";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, Calendar, DollarSign, Package2, Truck } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PoStatus } from "@/types";
import { PO_STATUSES } from "@/types";
import { useState } from "react";
import { DraftEmailDialog } from "@/components/ai/draft-email-dialog";

export const Route = createFileRoute("/_authenticated/purchase-orders/$id")({
  head: () => ({
    meta: [
      { title: "Purchase Order — Heath & Keane Procurement" },
      { name: "description", content: "Track purchase order status and timeline." },
      { property: "og:title", content: "Purchase Order — Heath & Keane Procurement" },
      { property: "og:description", content: "Track purchase order status and timeline." },
    ],
  }),
  component: PurchaseOrderDetailPage,
});

function PurchaseOrderDetailPage() {
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const [newStatus, setNewStatus] = useState<PoStatus | "">("");
  const [note, setNote] = useState("");

  const { data: po, isLoading } = useQuery({
    queryKey: ["purchase-orders", id],
    queryFn: () => mockApi.getPurchaseOrder(id),
  });

  const updateStatus = useMutation({
    mutationFn: ({ status, note }: { status: PoStatus; note?: string }) =>
      mockApi.updatePurchaseOrderStatus(id, status, note),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["purchase-orders", id] });
      void queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Status updated");
      setNewStatus("");
      setNote("");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (isLoading || !po) {
    return (
      <div className="space-y-6">
        <PageHeader title="Purchase Order" description="Loading…" />
        <div className="h-96 rounded-lg border border-border bg-card" />
      </div>
    );
  }

  const nextOptions = PO_STATUSES.filter((s) => s !== po.status && s !== "cancelled");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link to="/purchase-orders" search={{ status: "all", q: "" }}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <PageHeader
            title={po.reference}
            description={po.supplierName}
            actions={
              <DraftEmailDialog
                supplierId={po.supplierId}
                purchaseOrderId={po.id}
                defaultPurpose="order_confirmation"
              />
            }
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusBadge status={po.status} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-gold" />
            <div className="text-lg font-medium">
              {po.totalPrice.toLocaleString()} {po.currency}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Order date</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gold" />
            <div className="text-lg font-medium">{new Date(po.orderDate).toLocaleDateString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Expected delivery</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-gold" />
            <div className="text-lg font-medium">{new Date(po.expectedDelivery).toLocaleDateString()}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-normal">Line items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
                  <tr className="text-xs tracking-[0.1em] text-muted-foreground uppercase">
                    <th className="px-4 py-3 font-medium">Description</th>
                    <th className="px-4 py-3 font-medium">Qty</th>
                    <th className="px-4 py-3 font-medium">Unit</th>
                    <th className="px-4 py-3 text-right font-medium">Unit price</th>
                    <th className="px-4 py-3 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {po.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">{item.description}</td>
                      <td className="px-4 py-3 tabular-nums">{item.quantity}</td>
                      <td className="px-4 py-3 text-muted-foreground">{item.unit}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {item.unitPrice.toLocaleString()} {po.currency}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-medium">
                        {item.totalPrice.toLocaleString()} {po.currency}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-muted/20">
                    <td colSpan={4} className="px-4 py-3 text-right font-medium">
                      Total
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">
                      {po.totalPrice.toLocaleString()} {po.currency}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-normal">Status timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4">
                {po.history.map((entry, index) => (
                  <li key={index} className="relative pl-6">
                    <span className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-gold" />
                    {index !== po.history.length - 1 && (
                      <span className="absolute left-[4px] top-4 h-full w-px bg-border" />
                    )}
                    <div className="text-sm font-medium capitalize">{entry.status.replace("_", " ")}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(entry.timestamp).toLocaleString()} — {entry.note}
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          {po.status !== "delivered" && po.status !== "cancelled" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-normal">Update status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>New status</Label>
                  <Select value={newStatus} onValueChange={(value) => setNewStatus(value as PoStatus)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {nextOptions.map((status) => (
                        <SelectItem key={status} value={status}>
                          <span className="capitalize">{status.replace("_", " ")}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="note">Note</Label>
                  <Input id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Status update note" />
                </div>
                <Button
                  className="w-full"
                  disabled={!newStatus || updateStatus.isPending}
                  onClick={() => newStatus && updateStatus.mutate({ status: newStatus, note })}
                >
                  Update status
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
