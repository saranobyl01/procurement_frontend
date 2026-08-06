import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Package } from "lucide-react";

export const Route = createFileRoute("/_authenticated/purchase-orders")({
  head: () => ({
    meta: [
      { title: "Purchase Orders — Heath & Keane Procurement" },
      { name: "description", content: "Create, approve and track purchase orders." },
    ],
  }),
  component: PurchaseOrdersPage,
});

function PurchaseOrdersPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Purchase Orders" description="PO lifecycle and approval tracking." />
      <EmptyState
        icon={Package}
        title="Purchase orders coming soon"
        description="Generate POs from awarded quotations and track approvals."
      />
    </div>
  );
}
