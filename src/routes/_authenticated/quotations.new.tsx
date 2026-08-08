import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { mockApi } from "@/mocks/api";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { Paginated, Supplier } from "@/types";

const schema = z.object({
  rfqId: z.string().min(1, "Select an RFQ"),
  supplierId: z.string().min(1, "Select a supplier"),
  incoterm: z.string().min(1, "Required"),
  leadTimeDays: z.coerce.number().min(1, "At least 1 day"),
  validUntil: z.string().min(1, "Required"),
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

export const Route = createFileRoute("/_authenticated/quotations/new")({
  head: () => ({
    meta: [
      { title: "New Quotation — Heath & Keane Procurement" },
      { name: "description", content: "Manually enter a supplier quotation." },
      { property: "og:title", content: "New Quotation — Heath & Keane Procurement" },
      { property: "og:description", content: "Manually enter a supplier quotation." },
    ],
  }),
  component: NewQuotationPage,
});

function NewQuotationPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [rfqId, setRfqId] = useState("");

  const { data: rfqs = [] } = useQuery({
    queryKey: ["rfqs"],
    queryFn: () => mockApi.listRfqs(),
  });
  const { data: suppliers } = useQuery<Paginated<Supplier>>({
    queryKey: ["suppliers"],
    queryFn: () => mockApi.listSuppliers({ pageSize: 100 }),
  });

  const supplierOptions = suppliers?.items ?? [];

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      rfqId: "",
      supplierId: "",
      incoterm: "",
      leadTimeDays: 30,
      validUntil: "",
      notes: "",
      items: [{ description: "", quantity: 1, unit: "", unitPrice: 0 }],
    },
  });

  const items = useFieldArray({ control: form.control, name: "items" });

  const create = useMutation({
    mutationFn: mockApi.createQuotation,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["quotations"] });
      toast.success("Quotation created");
      navigate({ to: "/quotations", search: { status: "all", q: "" } });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const selectedRfq = rfqs.find((r) => r.id === rfqId);

  const onSubmit = (values: FormValues) => {
    const rfq = rfqs.find((r) => r.id === values.rfqId);
    const supplier = (suppliers?.items ?? []).find((s) => s.id === values.supplierId);
    if (!rfq || !supplier) return;
    const total = values.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    create.mutate({
      ...values,
      rfqReference: rfq.reference,
      supplierName: supplier.name,
      status: "pending",
      currency: rfq.currency,
      totalPrice: total,
      notes: values.notes || "",
      items: values.items.map((item, i) => ({
        id: `qi-${Date.now()}-${i}`,
        ...item,
        totalPrice: item.quantity * item.unitPrice,
      })),
    });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Manual quotation" description="Enter a supplier quote manually." />
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="rfqId">RFQ</Label>
              <select
                id="rfqId"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                {...form.register("rfqId", { onChange: (e) => setRfqId(e.target.value) })}
              >
                <option value="">Select RFQ</option>
                {rfqs.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.reference} — {r.title}
                  </option>
                ))}
              </select>
              {form.formState.errors.rfqId && <p className="text-xs text-destructive">{form.formState.errors.rfqId.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplierId">Supplier</Label>
              <select
                id="supplierId"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                {...form.register("supplierId")}
              >
                <option value="">Select supplier</option>
                {supplierOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              {form.formState.errors.supplierId && <p className="text-xs text-destructive">{form.formState.errors.supplierId.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="incoterm">Incoterm</Label>
              <Input id="incoterm" {...form.register("incoterm")} />
              {form.formState.errors.incoterm && <p className="text-xs text-destructive">{form.formState.errors.incoterm.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="leadTimeDays">Lead time (days)</Label>
              <Input id="leadTimeDays" type="number" {...form.register("leadTimeDays")} />
              {form.formState.errors.leadTimeDays && <p className="text-xs text-destructive">{form.formState.errors.leadTimeDays.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="validUntil">Valid until</Label>
              <Input id="validUntil" type="date" {...form.register("validUntil")} />
              {form.formState.errors.validUntil && <p className="text-xs text-destructive">{form.formState.errors.validUntil.message}</p>}
            </div>
            {selectedRfq && (
              <div className="space-y-2">
                <Label>Currency</Label>
                <div className="h-10 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                  {selectedRfq.currency}
                </div>
              </div>
            )}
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
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/quotations", search: { status: "all", q: "" } })}>
            Cancel
          </Button>
          <Button type="submit" disabled={create.isPending}>
            Save quotation
          </Button>
        </div>
      </form>
    </div>
  );
}
