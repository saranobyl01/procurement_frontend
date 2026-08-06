import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/ai")({
  head: () => ({
    meta: [
      { title: "AI Assistant — Heath & Keane Procurement" },
      { name: "description", content: "AI-powered sourcing recommendations and analysis." },
    ],
  }),
  component: AiPage,
});

function AiPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="AI Assistant" description="AI-powered sourcing and analysis." />
      <EmptyState
        icon={Sparkles}
        title="AI features coming soon"
        description="Ask questions about suppliers, compare RFQ responses and surface risks."
      />
    </div>
  );
}
