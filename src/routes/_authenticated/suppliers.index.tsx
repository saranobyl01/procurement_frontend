import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { SupplierFormSheet } from "@/components/suppliers/supplier-form-sheet";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { mockApi } from "@/mocks/api";
import { DraftEmailDialog } from "@/components/ai/draft-email-dialog";
import type { Supplier } from "@/types";

export const Route = createFileRoute("/_authenticated/suppliers/")({
  head: () => ({
    meta: [
      { title: "Suppliers — Heath & Keane Procurement" },
      { name: "description", content: "Manage your supply base: contacts, categories, ratings and performance." },
      { property: "og:title", content: "Suppliers — Heath & Keane Procurement" },
      {
        property: "og:description",
        content: "Manage your supply base: contacts, categories, ratings and performance.",
      },
    ],
  }),
  component: SuppliersPage,
});

function SuppliersPage() {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [open, setOpen] = useState(false);
  const debounced = useDebouncedValue(search);

  const query = useQuery({
    queryKey: ["suppliers", debounced],
    queryFn: () => mockApi.listSuppliers({ search: debounced }),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        description="Your approved and prospective supply base."
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus strokeWidth={1.5} />
            Add supplier
          </Button>
        }
      />

      <div className="relative max-w-sm">
        <Search
          className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <Input
          className="pl-9"
          placeholder="Search suppliers"
          aria-label="Search suppliers"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-xs">
        <table className="w-full min-w-[800px] text-sm">
          <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
            <tr className="text-xs tracking-[0.1em] text-muted-foreground uppercase">
              <th className="px-4 py-3 font-medium">Company</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Country</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">On-time</th>
              <th className="px-4 py-3 text-right font-medium">Rating</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {query.isLoading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3" colSpan={7}>
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              : query.data?.items.map((supplier) => (
                  <tr key={supplier.id} className="transition-colors hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{supplier.name}</p>
                      <p className="text-xs text-muted-foreground">{supplier.contactEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{supplier.category}</td>
                    <td className="px-4 py-3 text-muted-foreground">{supplier.country}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={supplier.status} />
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{supplier.onTimeRate}%</td>
                    <td className="px-4 py-3 text-right tabular-nums">{supplier.rating.toFixed(1)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <DraftEmailDialog supplierId={supplier.id} />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditing(supplier);
                            setOpen(true);
                          }}
                        >
                          Edit
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
        {!query.isLoading && (query.data?.items.length ?? 0) === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">No suppliers match your search.</p>
        ) : null}
      </div>

      <SupplierFormSheet open={open} onOpenChange={setOpen} supplier={editing} />
    </div>
  );
}