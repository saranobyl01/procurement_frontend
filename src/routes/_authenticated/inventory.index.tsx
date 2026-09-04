import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Boxes, Search, AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { EmptyState } from "@/components/common/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { mockApi } from "@/mocks/api";
import { INVENTORY_STATUSES, type InventoryStatus } from "@/types";

const ALL_STATUSES = ["all", ...INVENTORY_STATUSES] as const;

export const Route = createFileRoute("/_authenticated/inventory/")({
  validateSearch: (search) => {
    const rawStatus = search["status"];
    const status = ALL_STATUSES.includes(rawStatus as (typeof ALL_STATUSES)[number]) ? (rawStatus as InventoryStatus | "all") : "all";
    const q = typeof search["q"] === "string" ? search["q"] : "";
    return { status, q };
  },
  head: () => ({
    meta: [
      { title: "Inventory — Heath & Keane Procurement" },
      { name: "description", content: "Stock levels, reorder thresholds and consumption." },
      { property: "og:title", content: "Inventory — Heath & Keane Procurement" },
      { property: "og:description", content: "Stock levels, reorder thresholds and consumption." },
    ],
  }),
  component: InventoryPage,
});

function InventoryPage() {
  const { status, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [search, setSearch] = useState(q);
  const debouncedSearch = useDebouncedValue(search, 250);

  const query = useQuery({
    queryKey: ["inventory", { status, search: debouncedSearch }],
    queryFn: () => mockApi.listInventory({ status, search: debouncedSearch }),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Inventory" description="Stock levels and reorder planning." />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs className="min-w-0"
          value={status}
          onValueChange={(value) => navigate({ search: { ...Route.useSearch(), status: value as InventoryStatus | "all" } })}
        >
          <TabsList>
            {(ALL_STATUSES as unknown as (InventoryStatus | "all")[]).map((key) => (
              <TabsTrigger key={key} value={key}>
                {key === "all" ? "All" : key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search inventory…"
            className="pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              navigate({ search: { ...Route.useSearch(), q: e.target.value } });
            }}
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-xs">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
            <tr className="text-xs tracking-[0.1em] text-muted-foreground uppercase">
              <th className="px-4 py-3 font-medium">SKU</th>
              <th className="px-4 py-3 font-medium">Item</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Location</th>
              <th className="px-4 py-3 font-medium">Qty</th>
              <th className="px-4 py-3 font-medium">Reserved</th>
              <th className="px-4 py-3 font-medium">Available</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {query.isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-3" colSpan={8}>
                    <Skeleton className="h-4 w-full" />
                  </td>
                </tr>
              ))
            ) : query.data?.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12">
                  <EmptyState
                    icon={Boxes}
                    title="No inventory found"
                    description={status === "all" ? "No inventory items exist yet." : "No inventory matches the selected status."}
                  />
                </td>
              </tr>
            ) : (
              query.data?.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">
                    <Link to="/inventory/$id" params={{ id: item.id }} className="hover:text-gold hover:underline">
                      {item.sku}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{item.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{item.category}</td>
                  <td className="px-4 py-3 text-muted-foreground">{item.location}</td>
                  <td className="px-4 py-3 tabular-nums">{item.quantity.toLocaleString()}</td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">{item.reserved.toLocaleString()}</td>
                  <td className="px-4 py-3 tabular-nums font-medium">{item.available.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={item.status} />
                    {item.status === "low_stock" && <AlertTriangle className="ml-2 inline h-3.5 w-3.5 text-warning" aria-label="Low stock" />}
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
