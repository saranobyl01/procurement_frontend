import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { getRouteApi } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Calendar, CheckCircle2, FileText, Mail, Send, Trash2, Truck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/common/status-badge";
import { RfqResponseComparison } from "@/components/rfqs/rfq-response-comparison";
import { QuoteAnalysisPanel } from "@/components/ai/quote-analysis-panel";
import { mockApi } from "@/mocks/api";
import { rfqQueryOptions } from "./rfqs.$id";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const routeApi = getRouteApi("/_authenticated/rfqs/$id");

export const Route = createFileRoute("/_authenticated/rfqs/$id/")({
  head: () => ({
    meta: [
      { title: "RFQ Detail — Heath & Keane Procurement" },
      { name: "description", content: "View RFQ details, line items and supplier responses." },
    ],
  }),
  component: RfqDetailPage,
});

function RfqDetailPage() {
  const { id } = routeApi.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: rfq } = useSuspenseQuery(rfqQueryOptions(id));

  const send = useMutation({
    mutationFn: () => mockApi.sendRfq(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["rfqs"] });
      void queryClient.invalidateQueries({ queryKey: ["rfq", id] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("RFQ sent to suppliers");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const close = useMutation({
    mutationFn: () => mockApi.closeRfq(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["rfqs"] });
      void queryClient.invalidateQueries({ queryKey: ["rfq", id] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("RFQ closed");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: () => mockApi.deleteRfq(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["rfqs"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("RFQ deleted");
      navigate({ to: "/rfqs", search: { status: "all", q: "" } });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const canSend = rfq.status === "draft";
  const canClose = rfq.status !== "closed" && rfq.status !== "draft";
  const canEdit = rfq.status === "draft";

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <Button variant="outline" size="icon" asChild className="shrink-0">
          <Link to="/rfqs" search={{ status: "all", q: "" }}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">{rfq.title}</h1>
            <StatusBadge status={rfq.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {rfq.reference} · Created {new Date(rfq.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {canEdit ? (
            <Button variant="outline" asChild>
              <Link to="/rfqs/$id/edit" params={{ id }}>
                Edit
              </Link>
            </Button>
          ) : null}
          {canSend ? (
            <Button onClick={() => send.mutate()} disabled={send.isPending}>
              <Send className="mr-1.5 h-4 w-4" />
              Send RFQ
            </Button>
          ) : null}
          {canClose ? (
            <Button variant="outline" onClick={() => close.mutate()} disabled={close.isPending}>
              <XCircle className="mr-1.5 h-4 w-4" />
              Close
            </Button>
          ) : null}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this RFQ?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently remove {rfq.reference} and its responses. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => remove.mutate()} className="bg-destructive text-destructive-foreground">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard icon={FileText} label="Category" value={rfq.category} />
        <SummaryCard icon={Calendar} label="Due date" value={new Date(rfq.dueDate).toLocaleDateString()} />
        <SummaryCard icon={Mail} label="Suppliers invited" value={String(rfq.supplierIds.length)} />
        <SummaryCard icon={Truck} label="Delivery terms" value={rfq.deliveryTerms} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Line items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-sm">
                  <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
                    <tr className="text-xs text-muted-foreground uppercase">
                      <th className="px-4 py-3 font-medium">Description</th>
                      <th className="px-4 py-3 font-medium text-right">Quantity</th>
                      <th className="px-4 py-3 font-medium">Unit</th>
                      <th className="px-4 py-3 font-medium text-right">Target price</th>
                      <th className="px-4 py-3 font-medium text-right">Total target</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {rfq.items.map((item) => (
                      <tr key={item.id} className="hover:bg-muted/40">
                        <td className="px-4 py-3">{item.description}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{item.quantity.toLocaleString()}</td>
                        <td className="px-4 py-3">{item.unit}</td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {rfq.currency} {item.targetPrice.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {rfq.currency} {(item.quantity * item.targetPrice).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <RfqResponseComparison rfq={rfq} />

          {rfq.responses.length ? <QuoteAnalysisPanel rfqId={rfq.id} /> : null}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {rfq.notes || "No notes added."}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Invited suppliers</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {rfq.supplierIds.length ? (
                  rfq.supplierIds.map((sid) => (
                    <li key={sid} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      <span className="text-muted-foreground">{sid}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-muted-foreground">No suppliers selected.</li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40">
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground uppercase">{label}</p>
          <p className="truncate text-sm font-medium">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
