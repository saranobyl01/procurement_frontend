import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { mockApi } from "@/mocks/api";
import type { Rfq, RfqLineItem } from "@/types";

const lineItemSchema = z.object({
  id: z.string().optional(),
  description: z.string().min(2, "Description is required"),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  unit: z.string().min(1, "Unit is required"),
  targetPrice: z.coerce.number().min(0, "Price must be 0 or more"),
});

const schema = z.object({
  title: z.string().min(3, "Title is required"),
  category: z.string().min(1, "Category is required"),
  currency: z.string().min(1, "Currency is required"),
  deliveryTerms: z.string().min(1, "Delivery terms are required"),
  dueDate: z.string().min(1, "Due date is required"),
  notes: z.string(),
  items: z.array(lineItemSchema).min(1, "Add at least one line item"),
  supplierIds: z.array(z.string()).min(1, "Select at least one supplier"),
  status: z.enum(["draft", "sent"]),
});

export type RfqFormValues = z.infer<typeof schema>;

const EMPTY_ITEM: RfqLineItem = {
  id: "",
  description: "",
  quantity: 1,
  unit: "",
  targetPrice: 0,
};

const EMPTY_VALUES: RfqFormValues = {
  title: "",
  category: "",
  currency: "EUR",
  deliveryTerms: "",
  dueDate: "",
  notes: "",
  items: [{ ...EMPTY_ITEM }],
  supplierIds: [],
  status: "draft",
};

const COMMON_CATEGORIES = [
  "Raw Materials",
  "Components",
  "Packaging",
  "Logistics",
  "Tooling",
  "Chemicals",
  "Services",
  "MRO",
];

const CURRENCIES = ["EUR", "USD", "GBP", "SGD", "JPY"];

const DELIVERY_TERMS = ["EXW", "FCA", "FAS", "FOB", "CFR", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP"];

export function RfqForm({
  initialRfq,
  onSubmit,
  isSubmitting,
}: {
  initialRfq?: Rfq;
  onSubmit: (values: RfqFormValues, action: "draft" | "send") => void;
  isSubmitting: boolean;
}) {
  const form = useForm<RfqFormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_VALUES,
  });

  useEffect(() => {
    if (!initialRfq) {
      form.reset(EMPTY_VALUES);
      return;
    }
    form.reset({
      title: initialRfq.title,
      category: initialRfq.category,
      currency: initialRfq.currency,
      deliveryTerms: initialRfq.deliveryTerms,
      dueDate: initialRfq.dueDate,
      notes: initialRfq.notes,
      items: initialRfq.items.length ? initialRfq.items : [{ ...EMPTY_ITEM }],
      supplierIds: initialRfq.supplierIds,
      status: initialRfq.status === "draft" ? "draft" : "sent",
    });
  }, [initialRfq, form]);

  const itemsField = useFieldArray({ control: form.control, name: "items" });

  const suppliersQuery = useQuery({
    queryKey: ["suppliers", "all"],
    queryFn: () => mockApi.listSuppliers({ page: 1, pageSize: 1000 }),
  });

  const suppliers = suppliersQuery.data?.items ?? [];

  const submit = (action: "draft" | "send") => {
    const status = action === "draft" ? "draft" : "sent";
    form.handleSubmit((values) => onSubmit({ ...values, status }, action))();
  };

  const fieldError = (name: keyof RfqFormValues) =>
    form.formState.errors[name] ? (
      <p className="text-xs text-destructive">{form.formState.errors[name]?.message}</p>
    ) : null;

  return (
    <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="details">1. Details</TabsTrigger>
          <TabsTrigger value="items">2. Line items</TabsTrigger>
          <TabsTrigger value="suppliers">3. Suppliers</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">RFQ title</Label>
            <Input id="title" placeholder="e.g. Cold-rolled steel coil — Q3 replenishment" {...form.register("title")} />
            {fieldError("title")}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={form.watch("category")} onValueChange={(v) => form.setValue("category", v)}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {COMMON_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldError("category")}
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select value={form.watch("currency")} onValueChange={(v) => form.setValue("currency", v)}>
                <SelectTrigger id="currency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldError("currency")}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="deliveryTerms">Delivery terms</Label>
              <Select value={form.watch("deliveryTerms")} onValueChange={(v) => form.setValue("deliveryTerms", v)}>
                <SelectTrigger id="deliveryTerms">
                  <SelectValue placeholder="Select Incoterm" />
                </SelectTrigger>
                <SelectContent>
                  {DELIVERY_TERMS.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldError("deliveryTerms")}
            </div>

            <div className="space-y-2">
              <Label htmlFor="dueDate">Response due date</Label>
              <Input id="dueDate" type="date" {...form.register("dueDate")} />
              {fieldError("dueDate")}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" placeholder="Requirements, certifications, packaging instructions..." {...form.register("notes")} />
            {fieldError("notes")}
          </div>
        </TabsContent>

        <TabsContent value="items" className="space-y-4">
          {fieldError("items")}
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[600px] text-sm">
              <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
                <tr className="text-xs text-muted-foreground uppercase">
                  <th className="px-3 py-2 font-medium">Description</th>
                  <th className="px-3 py-2 font-medium">Qty</th>
                  <th className="px-3 py-2 font-medium">Unit</th>
                  <th className="px-3 py-2 font-medium">Target price</th>
                  <th className="px-3 py-2 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {itemsField.fields.map((field, index) => (
                  <tr key={field.id}>
                    <td className="px-3 py-2">
                      <Input
                        placeholder="Item description"
                        {...form.register(`items.${index}.description`)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Input type="number" min={1} {...form.register(`items.${index}.quantity`)} />
                    </td>
                    <td className="px-3 py-2">
                      <Input placeholder="e.g. pcs" {...form.register(`items.${index}.unit`)} />
                    </td>
                    <td className="px-3 py-2">
                      <Input type="number" min={0} step="0.01" {...form.register(`items.${index}.targetPrice`)} />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => itemsField.remove(index)}
                        disabled={itemsField.fields.length === 1}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => itemsField.append({ ...EMPTY_ITEM })}
          >
            <Plus className="mr-1 h-4 w-4" />
            Add line item
          </Button>
        </TabsContent>

        <TabsContent value="suppliers" className="space-y-4">
          <div className="space-y-2">
            <Label>Select suppliers to invite</Label>
            {fieldError("supplierIds")}
          </div>
          {suppliersQuery.isLoading ? (
            <p className="text-sm text-muted-foreground">Loading suppliers…</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {suppliers.map((supplier) => {
                const selected = form.watch("supplierIds").includes(supplier.id);
                return (
                  <label
                    key={supplier.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                      selected ? "border-primary bg-primary/5" : "border-border hover:bg-muted/40"
                    }`}
                  >
                    <Checkbox
                      checked={selected}
                      onCheckedChange={(checked) => {
                        const current = form.getValues("supplierIds");
                        form.setValue(
                          "supplierIds",
                          checked ? [...current, supplier.id] : current.filter((id) => id !== supplier.id),
                          { shouldValidate: true },
                        );
                      }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{supplier.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {supplier.category} · {supplier.country}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
        <Button type="button" variant="outline" onClick={() => submit("draft")} disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : null}
          Save draft
        </Button>
        <Button type="button" onClick={() => submit("send")} disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : null}
          {initialRfq ? "Save & send" : "Create & send"}
        </Button>
      </div>
    </form>
  );
}
