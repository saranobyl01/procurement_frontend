import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Search, Trash2, Trophy } from "lucide-react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { mockApi } from "@/mocks/api";
import type { QuotationStatus } from "@/types";
import { useState } from "react";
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

export const Route = createFileRoute("/_authenticated/quotations/")({
  head: () => ({
    meta: [
      { title: "Quotations — Heath & Keane Procurement" },
      { name: "description", content: "Compare supplier quotations and award sourcing events." },
      { property: "og:title", content: "Quotations — Heath & Keane Procurement" },
      { property: "og:description", content: "Compare supplier quotations and award sourcing events." },
    ],
  }),
  validateSearch: (search) => ({
    status: (search["status"] as QuotationStatus | "all") || "all",
    q: (search["q"] as string) || "",
  }),
  component: QuotationsPage,
});

function QuotationsPage() {
  const search = Route.useSearch() as unknown as { status: QuotationStatus | "all"; q: string };
  const [query, setQuery] = useState(search.q);
  const debouncedQuery = useDebouncedValue(query, 250);
  const queryClient = useQueryClient();

  const { data: quotations = [], isLoading } = useQuery({
    queryKey: ["quotations", search.status, debouncedQuery],
    queryFn: () => mockApi.listQuotations({ status: search.status, search: debouncedQuery }),
  });

  const award = useMutation({
    mutationFn: (id: string) => mockApi.awardQuotation(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["quotations"] });
      void queryClient.invalidateQueries({ queryKey: ["rfqs"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Quotation awarded");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const [pendingId, setPendingId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quotations"
        description="Compare supplier quotes and award winning bids."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/quotations/new">Enter manual quote</Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs className="min-w-0"
          value={search.status}
          onValueChange={(value) =>
            Route.useNavigate()({ search: { ...search, status: value as QuotationStatus | "all" } })
          }
        >
          <TabsList className="bg-muted">
            {["all", "pending", "awarded", "rejected"].map((s) => (
              <TabsTrigger key={s} value={s} className="capitalize">
                {s}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by reference, supplier, RFQ…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-xs">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
            <tr className="text-xs tracking-[0.1em] text-muted-foreground uppercase">
              <th className="px-4 py-3 font-medium">Reference</th>
              <th className="px-4 py-3 font-medium">RFQ</th>
              <th className="px-4 py-3 font-medium">Supplier</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Lead time</th>
              <th className="px-4 py-3 text-right font-medium">Total</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">
                  Loading quotations…
                </td>
              </tr>
            ) : quotations.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                  No quotations found.
                </td>
              </tr>
            ) : (
              quotations.map((q) => (
                <tr key={q.id} className="transition-colors hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">
                    <Link to="/quotations/$id" params={{ id: q.id }} className="hover:text-primary hover:underline">
                      {q.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{q.rfqReference}</td>
                  <td className="px-4 py-3">{q.supplierName}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={q.status} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{q.leadTimeDays} days</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {q.totalPrice.toLocaleString()} {q.currency}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {q.status === "pending" && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-gold"
                          onClick={() => setPendingId(q.id)}
                          aria-label="Award quotation"
                        >
                          <Trophy className="h-4 w-4" />
                        </Button>
                      )}
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" asChild>
                        <Link to="/quotations/$id" params={{ id: q.id }} aria-label="View quotation">
                          <span className="sr-only">View</span>
                          →
                        </Link>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AlertDialog open={!!pendingId} onOpenChange={() => setPendingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Award quotation?</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark the selected quotation as awarded and reject all other pending quotes for the same RFQ.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingId(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingId) award.mutate(pendingId);
                setPendingId(null);
              }}
            >
              Award
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
