import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useController, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { mockApi } from "@/mocks/api";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

const schema = z.object({
  purchaseOrderId: z.string().min(1, "Select a purchase order"),
  carrier: z.string().min(1, "Carrier is required"),
  trackingNumber: z.string().min(1, "Tracking number is required"),
  origin: z.string().min(1, "Origin is required"),
  destination: z.string().min(1, "Destination is required"),
  scheduledPickup: z.string().min(1, "Required"),
  estimatedDelivery: z.string().min(1, "Required"),
});

type FormValues = z.infer<typeof schema>;

export const Route = createFileRoute("/_authenticated/shipments/new")({
  validateSearch: (search) => ({
    purchaseOrderId: (search["purchaseOrderId"] as string) || "",
  }),
  head: () => ({
    meta: [
      { title: "New Shipment — Heath & Keane Procurement" },
      { name: "description", content: "Create a new shipment from a purchase order." },
      { property: "og:title", content: "New Shipment — Heath & Keane Procurement" },
      { property: "og:description", content: "Create a new shipment from a purchase order." },
    ],
  }),
  component: NewShipmentPage,
});

function NewShipmentPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { purchaseOrderId: initialPoId } = Route.useSearch() as { purchaseOrderId?: string };

  const { data: purchaseOrders } = useQuery({
    queryKey: ["purchase-orders"],
    queryFn: () => mockApi.listPurchaseOrders(),
  });

  const eligible = purchaseOrders?.filter((po) => po.status === "confirmed" || po.status === "in_production" || po.status === "shipped") ?? [];

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      purchaseOrderId: initialPoId || "",
      carrier: "",
      trackingNumber: "",
      origin: "",
      destination: "",
      scheduledPickup: "",
      estimatedDelivery: "",
    },
  });

  const { field: poField } = useController({ control: form.control, name: "purchaseOrderId" });

  const create = useMutation({
    mutationFn: mockApi.createShipment,
    onSuccess: (shipment) => {
      void queryClient.invalidateQueries({ queryKey: ["shipments"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Shipment created");
      navigate({ to: "/shipments/$id", params: { id: shipment.id } });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link to="/shipments" search={{ status: "all", q: "" }}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <PageHeader title="New shipment" description="Book freight from a confirmed purchase order." />
      </div>

      <form
        onSubmit={form.handleSubmit((values) => {
          const po = eligible.find((p) => p.id === values.purchaseOrderId);
          if (!po) return;
          create.mutate({
            ...values,
            purchaseOrderId: po.id,
            purchaseOrderReference: po.reference,
            supplierId: po.supplierId,
            supplierName: po.supplierName,
            status: "booked",
            items: po.items.map((item) => ({ description: item.description, quantity: item.quantity, unit: item.unit })),
          });
        })}
        className="mx-auto max-w-2xl space-y-6"
      >
        <Card>
          <CardContent className="space-y-4 pt-6">
            <div className="space-y-2">
              <Label htmlFor="purchaseOrderId">Purchase order</Label>
              <Select value={poField.value} onValueChange={poField.onChange}>
                <SelectTrigger id="purchaseOrderId">
                  <SelectValue placeholder="Select purchase order" />
                </SelectTrigger>
                <SelectContent>
                  {eligible.map((po) => (
                    <SelectItem key={po.id} value={po.id}>
                      {po.reference} — {po.supplierName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.purchaseOrderId && (
                <p className="text-sm text-destructive">{form.formState.errors.purchaseOrderId.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="carrier">Carrier</Label>
                <Input id="carrier" {...form.register("carrier")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="trackingNumber">Tracking number</Label>
                <Input id="trackingNumber" {...form.register("trackingNumber")} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="origin">Origin</Label>
                <Input id="origin" {...form.register("origin")} placeholder="City, country" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="destination">Destination</Label>
                <Input id="destination" {...form.register("destination")} placeholder="City, country" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="scheduledPickup">Scheduled pickup</Label>
                <Input id="scheduledPickup" type="date" {...form.register("scheduledPickup")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimatedDelivery">Estimated delivery</Label>
                <Input id="estimatedDelivery" type="date" {...form.register("estimatedDelivery")} />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link to="/shipments" search={{ status: "all", q: "" }}>
              Cancel
            </Link>
          </Button>
          <Button type="submit" disabled={create.isPending}>
            Create shipment
          </Button>
        </div>
      </form>
    </div>
  );
}
