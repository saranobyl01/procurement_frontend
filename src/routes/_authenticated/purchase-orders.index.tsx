import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search } from "lucide-react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { mockApi } from "@/mocks/api";
import type { PoStatus } from "@/types";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/purchase-orders/")({
  head: () => ({
    meta: [
      { title: "Purchase Orders — Heath & Keane Procurement" },
      { name: "description", content: "Create, approve and track purchase orders." },
      { property: "og:title", content: "Purchase Orders — Heath & Keane Procurement" },
      { property: "og:description", content: "Create, approve and track purchase orders." },
    ],
  }),
  validateSearch: (search) => ({
    status: (search["status"] as PoStatus | "all") || "all",
    q: (search["q"] as string) || "",
  }),
  component: PurchaseOrdersPage,
});

function PurchaseOrdersPage() {
  const search = Route.useSearch() as unknown as { status: PoStatus | "all"; q: string };
  const [query, setQuery] = useState(search.q);
  const debouncedQuery = useDebouncedValue(query, 250);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["purchase-orders", search.status, debouncedQuery],
    queryFn: () => mockApi.listPurchaseOrders({ status: search.status, search: debouncedQuery }),
  });

  const statuses = ["all", "draft", "sent", "confirmed", "in_production", "shipped", "delivered", "cancelled"];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase Orders"
        description="PO lifecycle and approval tracking."
        actions={
          <Button asChild size="sm">
            <Link to="/purchase-orders/new" search={{ quotationId: "" }}>
              Create PO
            </Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs className="min-w-0"
          value={search.status}
          onValueChange={(value) =>
            Route.useNavigate()({ search: { ...search, status: value as PoStatus | "all" } })
          }
        >
          <TabsList className="bg-muted">
            {statuses.map((s) => (
              <TabsTrigger key={s} value={s} className="capitalize">
                {s.replace("_", " ")}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by reference, supplier…"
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
              <th className="px-4 py-3 font-medium">Supplier</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Order date</th>
              <th className="px-4 py-3 font-medium">Expected delivery</th>
              <th className="px-4 py-3 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">
                  Loading purchase orders…
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                  No purchase orders found.
                </td>
              </tr>
            ) : (
              orders.map((po) => (
                <tr key={po.id} className="transition-colors hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">
                    <Link
                      to="/purchase-orders/$id"
                      params={{ id: po.id }}
                      className="hover:text-primary hover:underline"
                    >
                      {po.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{po.supplierName}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={po.status} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{new Date(po.orderDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-muted-foreground">{new Date(po.expectedDelivery).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {po.totalPrice.toLocaleString()} {po.currency}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
