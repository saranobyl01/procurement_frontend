import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mockApi } from "@/mocks/api";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, Calendar, MapPin, Package2, Truck } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SHIPMENT_STATUSES, type ShipmentStatus } from "@/types";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/shipments/$id")({
  head: () => ({
    meta: [
      { title: "Shipment — Heath & Keane Procurement" },
      { name: "description", content: "Track shipment milestones and delivery status." },
      { property: "og:title", content: "Shipment — Heath & Keane Procurement" },
      { property: "og:description", content: "Track shipment milestones and delivery status." },
    ],
  }),
  component: ShipmentDetailPage,
});

function ShipmentDetailPage() {
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const [newStatus, setNewStatus] = useState<ShipmentStatus | "">("");
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");

  const { data: shipment, isLoading } = useQuery({
    queryKey: ["shipments", id],
    queryFn: () => mockApi.getShipment(id),
  });

  const updateStatus = useMutation({
    mutationFn: ({ status, location, note }: { status: ShipmentStatus; location: string; note?: string }) =>
      mockApi.updateShipmentStatus(id, status, { location, note }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["shipments", id] });
      void queryClient.invalidateQueries({ queryKey: ["shipments"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Milestone updated");
      setNewStatus("");
      setLocation("");
      setNote("");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (isLoading || !shipment) {
    return (
      <div className="space-y-6">
        <PageHeader title="Shipment" description="Loading…" />
        <div className="h-96 rounded-lg border border-border bg-card" />
      </div>
    );
  }

  const nextOptions = SHIPMENT_STATUSES.filter((s) => s !== shipment.status && s !== "exception");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link to="/shipments" search={{ status: "all", q: "" }}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <PageHeader title={shipment.reference} description={shipment.carrier} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusBadge status={shipment.status} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Tracking</CardTitle>
          </CardHeader>
          <CardContent className="text-lg font-medium">{shipment.trackingNumber}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Pickup</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gold" />
            <div className="text-lg font-medium">{new Date(shipment.scheduledPickup).toLocaleDateString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Estimated delivery</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-gold" />
            <div className="text-lg font-medium">{new Date(shipment.estimatedDelivery).toLocaleDateString()}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="font-normal">Cargo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-sm">
                  <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
                    <tr className="text-xs tracking-[0.1em] text-muted-foreground uppercase">
                      <th className="px-4 py-3 font-medium">Description</th>
                      <th className="px-4 py-3 text-right font-medium">Quantity</th>
                      <th className="px-4 py-3 text-right font-medium">Unit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {shipment.items.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3">{item.description}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{item.quantity.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right text-muted-foreground">{item.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-normal">Milestone timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-4">
                {shipment.milestones.map((entry, index) => (
                  <li key={index} className="relative pl-6">
                    <span className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-gold" />
                    {index !== shipment.milestones.length - 1 && (
                      <span className="absolute left-[4px] top-4 h-full w-px bg-border" />
                    )}
                    <div className="text-sm font-medium capitalize">{entry.status.replace(/_/g, " ")}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(entry.timestamp).toLocaleString()} — {entry.location}
                      {entry.note && ` — ${entry.note}`}
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-normal">Route</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold" />
                <div>
                  <div className="text-sm font-medium">Origin</div>
                  <div className="text-sm text-muted-foreground">{shipment.origin}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Package2 className="h-4 w-4 text-gold" />
                <div>
                  <div className="text-sm font-medium">Destination</div>
                  <div className="text-sm text-muted-foreground">{shipment.destination}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {shipment.status !== "delivered" && shipment.status !== "exception" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-normal">Update milestone</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>New status</Label>
                  <Select value={newStatus} onValueChange={(value) => setNewStatus(value as ShipmentStatus)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select milestone" />
                    </SelectTrigger>
                    <SelectContent>
                      {nextOptions.map((status) => (
                        <SelectItem key={status} value={status}>
                          <span className="capitalize">{status.replace(/_/g, " ")}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, country" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="note">Note</Label>
                  <Input id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Milestone note" />
                </div>
                <Button
                  className="w-full"
                  disabled={!newStatus || !location || updateStatus.isPending}
                  onClick={() => newStatus && location && updateStatus.mutate({ status: newStatus, location, note })}
                >
                  Update milestone
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
