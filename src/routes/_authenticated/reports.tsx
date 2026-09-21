import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SpendAnalysis } from "@/components/reports/spend-analysis";
import { SupplierScorecard } from "@/components/reports/supplier-scorecard";
import { SourcingAnalytics } from "@/components/reports/sourcing-analytics";
import { InventoryValuation } from "@/components/reports/inventory-valuation";
import { ProcurementSummaryCard } from "@/components/ai/procurement-summary";

export const Route = createFileRoute("/_authenticated/reports")({
  head: () => ({
    meta: [
      { title: "Reports — Heath & Keane Procurement" },
      { name: "description", content: "Spend analysis, supplier scorecards, sourcing savings and inventory valuation." },
      { property: "og:title", content: "Reports — Heath & Keane Procurement" },
      { property: "og:description", content: "Spend analysis, supplier scorecards, sourcing savings and inventory valuation." },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Spend, supplier performance, sourcing and inventory analytics." />

      <ProcurementSummaryCard />

      <Tabs defaultValue="spend">
        <TabsList className="bg-muted">
          <TabsTrigger value="spend">Spend</TabsTrigger>
          <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
          <TabsTrigger value="sourcing">Sourcing</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
        </TabsList>
        <TabsContent value="spend" className="mt-6">
          <SpendAnalysis />
        </TabsContent>
        <TabsContent value="suppliers" className="mt-6">
          <SupplierScorecard />
        </TabsContent>
        <TabsContent value="sourcing" className="mt-6">
          <SourcingAnalytics />
        </TabsContent>
        <TabsContent value="inventory" className="mt-6">
          <InventoryValuation />
        </TabsContent>
      </Tabs>
    </div>
  );
}
