import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { mockApi } from "@/mocks/api";
import type { Supplier } from "@/types";

const schema = z.object({
  name: z.string().min(2, "Company name is required"),
  category: z.string().min(2, "Category is required"),
  country: z.string().min(2, "Country is required"),
  contactName: z.string().min(2, "Contact name is required"),
  contactEmail: z.string().email("Enter a valid email address"),
  phone: z.string().min(5, "Enter a contact number"),
  status: z.enum(["active", "pending", "inactive"]),
  rating: z.coerce.number().min(0).max(5),
  onTimeRate: z.coerce.number().min(0).max(100),
});

type FormValues = z.infer<typeof schema>;

const EMPTY: FormValues = {
  name: "",
  category: "",
  country: "",
  contactName: "",
  contactEmail: "",
  phone: "",
  status: "pending",
  rating: 4,
  onTimeRate: 90,
};

export function SupplierFormSheet({
  open,
  onOpenChange,
  supplier,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplier: Supplier | null;
}) {
  const queryClient = useQueryClient();
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: EMPTY });

  useEffect(() => {
    if (!open) return;
    form.reset(
      supplier
        ? {
            name: supplier.name,
            category: supplier.category,
            country: supplier.country,
            contactName: supplier.contactName,
            contactEmail: supplier.contactEmail,
            phone: supplier.phone,
            status: supplier.status,
            rating: supplier.rating,
            onTimeRate: supplier.onTimeRate,
          }
        : EMPTY,
    );
  }, [open, supplier, form]);

  const save = useMutation({
    mutationFn: (values: FormValues) =>
      supplier ? mockApi.updateSupplier(supplier.id, values) : mockApi.createSupplier(values),
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      void queryClient.invalidateQueries({ queryKey: ["supplier", saved.id] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(supplier ? "Supplier updated" : "Supplier added");
      onOpenChange(false);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const field = (name: keyof FormValues, label: string, type = "text") => (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} type={type} {...form.register(name)} />
      {form.formState.errors[name] ? (
        <p className="text-xs text-destructive">{form.formState.errors[name]?.message as string}</p>
      ) : null}
    </div>
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="font-display">{supplier ? "Edit supplier" : "Add supplier"}</SheetTitle>
          <SheetDescription>
            {supplier ? "Update company and contact details." : "Register a new supplier in your supply base."}
          </SheetDescription>
        </SheetHeader>

        <form
          id="supplier-form"
          className="space-y-6 px-4"
          onSubmit={form.handleSubmit((values) => save.mutate(values))}
          noValidate
        >
          <section className="space-y-4">
            <h3 className="text-xs tracking-[0.12em] text-muted-foreground uppercase">Company</h3>
            {field("name", "Company name")}
            <div className="grid gap-4 sm:grid-cols-2">
              {field("category", "Category")}
              {field("country", "Country")}
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={form.watch("status")}
                onValueChange={(value) => form.setValue("status", value as FormValues["status"])}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs tracking-[0.12em] text-muted-foreground uppercase">Primary contact</h3>
            {field("contactName", "Contact name")}
            <div className="grid gap-4 sm:grid-cols-2">
              {field("contactEmail", "Email", "email")}
              {field("phone", "Phone")}
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs tracking-[0.12em] text-muted-foreground uppercase">Performance</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {field("rating", "Rating (0–5)", "number")}
              {field("onTimeRate", "On-time rate (%)", "number")}
            </div>
          </section>
        </form>

        <SheetFooter>
          <Button type="submit" form="supplier-form" disabled={save.isPending}>
            {save.isPending ? <Loader2 className="animate-spin" strokeWidth={1.5} /> : null}
            {supplier ? "Save changes" : "Add supplier"}
          </Button>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}