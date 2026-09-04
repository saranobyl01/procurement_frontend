import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mockApi } from "@/mocks/api";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, Calendar, DollarSign, Package2, Truck } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/quotations/$id")({
  head: () => ({
    meta: [
      { title: "Quotation — Heath & Keane Procurement" },
      { name: "description", content: "Review supplier quotation details and award." },
      { property: "og:title", content: "Quotation — Heath & Keane Procurement" },
      { property: "og:description", content: "Review supplier quotation details and award." },
    ],
  }),
  component: QuotationDetailPage,
});

function QuotationDetailPage() {
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const [confirmAward, setConfirmAward] = useState(false);
  const [confirmReject, setConfirmReject] = useState(false);

  const { data: quotation, isLoading } = useQuery({
    queryKey: ["quotations", id],
    queryFn: () => mockApi.getQuotation(id),
  });

  const award = useMutation({
    mutationFn: () => mockApi.awardQuotation(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["quotations"] });
      void queryClient.invalidateQueries({ queryKey: ["rfqs"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Quotation awarded");
      setConfirmAward(false);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const reject = useMutation({
    mutationFn: () => mockApi.rejectQuotation(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["quotations"] });
      toast.success("Quotation rejected");
      setConfirmReject(false);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (isLoading || !quotation) {
    return (
      <div className="space-y-6">
        <PageHeader title="Quotation" description="Loading…" />
        <div className="h-96 rounded-lg border border-border bg-card" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        <Button variant="outline" size="icon" asChild className="shrink-0">
          <Link to="/quotations" search={{ status: "all", q: "" }}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <PageHeader title={quotation.reference} description={quotation.rfqReference} />
        </div>
        <div className="flex items-center gap-2">
          {quotation.status === "pending" && (
            <>
              <Button variant="outline" onClick={() => setConfirmReject(true)}>
                Reject
              </Button>
              <Button onClick={() => setConfirmAward(true)}>Award</Button>
            </>
          )}
          {quotation.status === "awarded" && (
            <Button asChild>
              <Link to="/purchase-orders/new" search={{ quotationId: quotation.id }}>
                Create PO
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Supplier</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-medium">{quotation.supplierName}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total price</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-gold" />
            <div className="text-lg font-medium">
              {quotation.totalPrice.toLocaleString()} {quotation.currency}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Lead time</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-gold" />
            <div className="text-lg font-medium">{quotation.leadTimeDays} days</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusBadge status={quotation.status} />
          </CardContent>
        </Card>
      </div>

      <Card>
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
                {quotation.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">{item.description}</td>
                    <td className="px-4 py-3 tabular-nums">{item.quantity}</td>
                    <td className="px-4 py-3 text-muted-foreground">{item.unit}</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {item.unitPrice.toLocaleString()} {quotation.currency}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium">
                      {item.totalPrice.toLocaleString()} {quotation.currency}
                    </td>
                  </tr>
                ))}
                <tr className="bg-muted/20">
                  <td colSpan={4} className="px-4 py-3 text-right font-medium">
                    Total
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold">
                    {quotation.totalPrice.toLocaleString()} {quotation.currency}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {quotation.notes && (
        <Card>
          <CardHeader>
            <CardTitle className="font-normal">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{quotation.notes}</p>
          </CardContent>
        </Card>
      )}

      <AlertDialog open={confirmAward} onOpenChange={setConfirmAward}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Award this quotation?</AlertDialogTitle>
            <AlertDialogDescription>
              Other pending quotes for {quotation.rfqReference} will be marked as rejected and the RFQ will be closed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmAward(false)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => award.mutate()}>Award</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmReject} onOpenChange={setConfirmReject}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject this quotation?</AlertDialogTitle>
            <AlertDialogDescription>The supplier will be marked as rejected for this RFQ.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmReject(false)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => reject.mutate()}>Reject</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
