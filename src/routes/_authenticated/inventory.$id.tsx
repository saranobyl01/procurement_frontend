import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mockApi } from "@/mocks/api";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ArrowLeft, ArrowDown, ArrowUp, Package2, Warehouse } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/inventory/$id")({
  head: () => ({
    meta: [
      { title: "Inventory Item — Heath & Keane Procurement" },
      { name: "description", content: "Stock history, location and adjustment controls." },
      { property: "og:title", content: "Inventory Item — Heath & Keane Procurement" },
      { property: "og:description", content: "Stock history, location and adjustment controls." },
    ],
  }),
  component: InventoryDetailPage,
});

function InventoryDetailPage() {
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const [adjustment, setAdjustment] = useState("");
  const [note, setNote] = useState("");

  const { data: item, isLoading } = useQuery({
    queryKey: ["inventory", id],
    queryFn: () => mockApi.getInventoryItem(id),
  });

  const adjust = useMutation({
    mutationFn: ({ delta, note }: { delta: number; note: string }) => mockApi.adjustInventory(id, delta, note),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["inventory", id] });
      void queryClient.invalidateQueries({ queryKey: ["inventory"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Stock adjusted");
      setAdjustment("");
      setNote("");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (isLoading || !item) {
    return (
      <div className="space-y-6">
        <PageHeader title="Inventory" description="Loading…" />
        <div className="h-96 rounded-lg border border-border bg-card" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link to="/inventory" search={{ status: "all", q: "" }}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <PageHeader title={item.name} description={item.sku} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusBadge status={item.status} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">On hand</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Package2 className="h-4 w-4 text-gold" />
            <div className="text-lg font-medium">{item.quantity.toLocaleString()} {item.unit}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Available</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <ArrowUp className="h-4 w-4 text-gold" />
            <div className="text-lg font-medium">{item.available.toLocaleString()} {item.unit}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Location</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Warehouse className="h-4 w-4 text-gold" />
            <div className="text-lg font-medium">{item.location}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-normal">Stock history</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
                  <tr className="text-xs tracking-[0.1em] text-muted-foreground uppercase">
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Qty</th>
                    <th className="px-4 py-3 font-medium">Reference</th>
                    <th className="px-4 py-3 font-medium">Note</th>
                    <th className="px-4 py-3 text-right font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {item.history.map((entry, index) => (
                    <tr key={index}>
                      <td className="px-4 py-3 capitalize">{entry.type.replace(/_/g, " ")}</td>
                      <td className="px-4 py-3 tabular-nums">
                        <span className={entry.quantity >= 0 ? "text-success" : "text-destructive"}>
                          {entry.quantity >= 0 ? "+" : ""}
                          {entry.quantity.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{entry.reference || "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground">{entry.note}</td>
                      <td className="px-4 py-3 text-right text-muted-foreground">{new Date(entry.timestamp).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-normal">Adjust stock</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="adjustment">Quantity adjustment</Label>
                <Input
                  id="adjustment"
                  type="number"
                  value={adjustment}
                  onChange={(e) => setAdjustment(e.target.value)}
                  placeholder="Positive or negative number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="note">Note</Label>
                <Input id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reason for adjustment" />
              </div>
              <Button
                className="w-full"
                disabled={!adjustment || !note || adjust.isPending}
                onClick={() => {
                  const delta = parseInt(adjustment, 10);
                  if (!isNaN(delta)) adjust.mutate({ delta, note });
                }}
              >
                <ArrowDown className="mr-1.5 h-4 w-4" />
                Apply adjustment
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
