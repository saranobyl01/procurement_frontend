import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Boxes } from "lucide-react";

export const Route = createFileRoute("/_authenticated/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory — Heath & Keane Procurement" },
      { name: "description", content: "Stock levels, reorder thresholds and consumption." },
    ],
  }),
  component: InventoryPage,
});

function InventoryPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Inventory" description="Stock levels and reorder planning." />
      <EmptyState
        icon={Boxes}
        title="Inventory coming soon"
        description="Track on-hand stock, reorder points and consumption trends."
      />
    </div>
  );
}
