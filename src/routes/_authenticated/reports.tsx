import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { ChartNoAxesColumn } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports")({
  head: () => ({
    meta: [
      { title: "Reports — Heath & Keane Procurement" },
      { name: "description", content: "Spend, savings and supplier performance reports." },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Spend, savings and performance analytics." />
      <EmptyState
        icon={ChartNoAxesColumn}
        title="Reports coming soon"
        description="Build and export spend analysis, supplier scorecards and savings reports."
      />
    </div>
  );
}
