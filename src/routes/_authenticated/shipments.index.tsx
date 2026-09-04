import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Search, Ship } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { EmptyState } from "@/components/common/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { mockApi } from "@/mocks/api";
import { SHIPMENT_STATUSES, type ShipmentStatus } from "@/types";

const ALL_STATUSES = ["all", ...SHIPMENT_STATUSES] as const;

export const Route = createFileRoute("/_authenticated/shipments/")({
  validateSearch: (search) => {
    const rawStatus = search["status"];
    const status = ALL_STATUSES.includes(rawStatus as (typeof ALL_STATUSES)[number]) ? (rawStatus as ShipmentStatus | "all") : "all";
    const q = typeof search["q"] === "string" ? search["q"] : "";
    return { status, q };
  },
  head: () => ({
    meta: [
      { title: "Shipments — Heath & Keane Procurement" },
      { name: "description", content: "Track inbound shipments and delivery milestones." },
      { property: "og:title", content: "Shipments — Heath & Keane Procurement" },
      { property: "og:description", content: "Track inbound shipments and delivery milestones." },
    ],
  }),
  component: ShipmentsPage,
});

function ShipmentsPage() {
  const { status, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [search, setSearch] = useState(q);
  const debouncedSearch = useDebouncedValue(search, 250);

  const query = useQuery({
    queryKey: ["shipments", { status, search: debouncedSearch }],
    queryFn: () => mockApi.listShipments({ status, search: debouncedSearch }),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shipments"
        description="Inbound shipment visibility and milestone updates."
        actions={
          <Button asChild>
            <Link to="/shipments/new" search={{ purchaseOrderId: "" }}>
              <Plus className="mr-1.5 h-4 w-4" />
              New shipment
            </Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs className="min-w-0"
          value={status}
          onValueChange={(value) => navigate({ search: { ...Route.useSearch(), status: value as ShipmentStatus | "all" } })}
        >
          <TabsList>
            {(ALL_STATUSES as unknown as (ShipmentStatus | "all")[]).map((key) => (
              <TabsTrigger key={key} value={key}>
                {key === "all" ? "All" : key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search shipments…"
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
        <table className="w-full min-w-[860px] text-sm">
          <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
            <tr className="text-xs tracking-[0.1em] text-muted-foreground uppercase">
              <th className="px-4 py-3 font-medium">Reference</th>
              <th className="px-4 py-3 font-medium">PO</th>
              <th className="px-4 py-3 font-medium">Carrier</th>
              <th className="px-4 py-3 font-medium">Tracking</th>
              <th className="px-4 py-3 font-medium">Route</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">ETA</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {query.isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-3" colSpan={7}>
                    <Skeleton className="h-4 w-full" />
                  </td>
                </tr>
              ))
            ) : query.data?.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12">
                  <EmptyState
                    icon={Ship}
                    title="No shipments found"
                    description={status === "all" ? "Create a shipment from a purchase order." : "No shipments match the selected status."}
                  />
                </td>
              </tr>
            ) : (
              query.data?.map((shipment) => (
                <tr key={shipment.id} className="transition-colors hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">
                    <Link to="/shipments/$id" params={{ id: shipment.id }} className="hover:text-gold hover:underline">
                      {shipment.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{shipment.purchaseOrderReference}</td>
                  <td className="px-4 py-3">{shipment.carrier}</td>
                  <td className="px-4 py-3 text-muted-foreground">{shipment.trackingNumber}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {shipment.origin} → {shipment.destination}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={shipment.status} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{new Date(shipment.estimatedDelivery).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
