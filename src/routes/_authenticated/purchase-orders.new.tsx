import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useController, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { mockApi } from "@/mocks/api";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

const schema = z.object({
  supplierId: z.string().min(1, "Select a supplier"),
  incoterm: z.string().min(1, "Required"),
  orderDate: z.string().min(1, "Required"),
  expectedDelivery: z.string().min(1, "Required"),
  notes: z.string().optional(),
  items: z.array(
    z.object({
      description: z.string().min(1, "Required"),
      quantity: z.coerce.number().min(1, "Required"),
      unit: z.string().min(1, "Required"),
      unitPrice: z.coerce.number().min(0, "Required"),
    }),
  ).min(1, "At least one item"),
});

type FormValues = z.infer<typeof schema>;

export const Route = createFileRoute("/_authenticated/purchase-orders/new")({
  head: () => ({
    meta: [
      { title: "New Purchase Order — Heath & Keane Procurement" },
      { name: "description", content: "Create a new purchase order." },
      { property: "og:title", content: "New Purchase Order — Heath & Keane Procurement" },
      { property: "og:description", content: "Create a new purchase order." },
    ],
  }),
  validateSearch: (search) => ({
    quotationId: (search["quotationId"] as string) || "",
  }),
  component: NewPurchaseOrderPage,
});

function NewPurchaseOrderPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { quotationId } = Route.useSearch() as { quotationId?: string };

  const { data: quotation, isLoading: isLoadingQuotation } = useQuery({
    queryKey: ["quotations", quotationId],
    queryFn: () => (quotationId ? mockApi.getQuotation(quotationId) : null),
    enabled: Boolean(quotationId),
  });

  const { data: suppliers, isLoading: isLoadingSuppliers } = useQuery({
    queryKey: ["suppliers"],
    queryFn: () => mockApi.listSuppliers({ pageSize: 100 }),
  });

  const isLoading = isLoadingQuotation || isLoadingSuppliers;

  const supplierOptions = suppliers?.items ?? [];
  const initialValues = useMemo(() => {
    const today = new Date();
    const delivery = new Date(today);
    delivery.setDate(today.getDate() + 14);
    return {
      supplierId: quotation?.supplierId || "",
      incoterm: quotation?.incoterm || "",
      orderDate: today.toISOString().slice(0, 10),
      expectedDelivery: quotation ? delivery.toISOString().slice(0, 10) : "",
      notes: quotation?.notes || "",
      items: quotation?.items.length ? quotation.items.map((item) => ({ ...item })) : [{ description: "", quantity: 1, unit: "", unitPrice: 0 }],
    };
  }, [quotation]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
    values: initialValues,
  });

  const items = useFieldArray({ control: form.control, name: "items" });

  const create = useMutation({
    mutationFn: mockApi.createPurchaseOrder,
    onSuccess: (po) => {
      void queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Purchase order created");
      navigate({ to: "/purchase-orders/$id", params: { id: po.id } });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const supplierField = useController({ control: form.control, name: "supplierId" });

  const onSubmit = (values: FormValues) => {
    const supplier = supplierOptions.find((s) => s.id === values.supplierId);
    if (!supplier) return;
    const total = values.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    create.mutate({
      ...values,
      ...(quotationId ? { quotationId } : {}),
      supplierName: supplier.name,
      status: "draft",
      currency: quotation?.currency || "EUR",
      totalPrice: total,
      notes: values.notes || "",
      items: values.items.map((item, i) => ({
        id: `poi-${Date.now()}-${i}`,
        ...item,
        totalPrice: item.quantity * item.unitPrice,
      })),
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="New purchase order"
        description={quotation ? `Generated from ${quotation.reference}` : "Create a new purchase order manually."}
      />
      {isLoading ? (
        <Card>
          <CardContent className="p-6 space-y-4">
            <Skeleton className="h-8 w-1/2" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="supplierId">Supplier</Label>
              <Select
                value={supplierField.field.value}
                onValueChange={(value) => supplierField.field.onChange(value)}
              >
                <SelectTrigger id="supplierId">
                  <SelectValue placeholder="Select supplier" />
                </SelectTrigger>
                <SelectContent>
                  {supplierOptions.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.supplierId && <p className="text-xs text-destructive">{form.formState.errors.supplierId.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="incoterm">Incoterm</Label>
              <Input id="incoterm" {...form.register("incoterm")} />
              {form.formState.errors.incoterm && <p className="text-xs text-destructive">{form.formState.errors.incoterm.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="orderDate">Order date</Label>
              <Input id="orderDate" type="date" {...form.register("orderDate")} />
              {form.formState.errors.orderDate && <p className="text-xs text-destructive">{form.formState.errors.orderDate.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="expectedDelivery">Expected delivery</Label>
              <Input id="expectedDelivery" type="date" {...form.register("expectedDelivery")} />
              {form.formState.errors.expectedDelivery && <p className="text-xs text-destructive">{form.formState.errors.expectedDelivery.message}</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-medium">Line items</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => items.append({ description: "", quantity: 1, unit: "", unitPrice: 0 })}
              >
                <Plus className="mr-1 h-4 w-4" />
                Add item
              </Button>
            </div>
            <div className="space-y-3">
              {items.fields.map((field, index) => (
                <div key={field.id} className="grid gap-3 sm:grid-cols-[1fr,80px,80px,120px,auto]">
                  <Input placeholder="Description" {...form.register(`items.${index}.description`)} />
                  <Input placeholder="Qty" type="number" {...form.register(`items.${index}.quantity`)} />
                  <Input placeholder="Unit" {...form.register(`items.${index}.unit`)} />
                  <Input placeholder="Unit price" type="number" {...form.register(`items.${index}.unitPrice`)} />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => items.remove(index)}
                    disabled={items.fields.length === 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-2">
          <Label htmlFor="notes">Notes</Label>
          <textarea
            id="notes"
            rows={3}
            className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            {...form.register("notes")}
          />
        </div>

        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/purchase-orders", search: { status: "all", q: "" } })}>
            Cancel
          </Button>
          <Button type="submit" disabled={create.isPending}>
            Create PO
          </Button>
        </div>
      </form>
      )}
    </div>
  );
}
