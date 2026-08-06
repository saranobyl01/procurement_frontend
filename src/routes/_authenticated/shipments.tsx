import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Ship } from "lucide-react";

export const Route = createFileRoute("/_authenticated/shipments")({
  head: () => ({
    meta: [
      { title: "Shipments — Heath & Keane Procurement" },
      { name: "description", content: "Track inbound shipments and delivery milestones." },
    ],
  }),
  component: ShipmentsPage,
});

function ShipmentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Shipments" description="Inbound shipment visibility and milestone updates." />
      <EmptyState
        icon={Ship}
        title="Shipment tracking coming soon"
        description="Monitor cargo status, customs clearance and delivery windows."
      />
    </div>
  );
}
