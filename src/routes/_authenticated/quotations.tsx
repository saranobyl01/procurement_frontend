import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Files } from "lucide-react";

export const Route = createFileRoute("/_authenticated/quotations")({
  head: () => ({
    meta: [
      { title: "Quotations — Heath & Keane Procurement" },
      { name: "description", content: "Compare supplier quotations and award sourcing events." },
    ],
  }),
  component: QuotationsPage,
});

function QuotationsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Quotations" description="Quote comparison and award workspace." />
      <EmptyState
        icon={Files}
        title="Quotations coming soon"
        description="Award RFQ responses and manage supplier quotations here."
      />
    </div>
  );
}
