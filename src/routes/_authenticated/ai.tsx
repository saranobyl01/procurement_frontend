import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AssistantChat } from "@/components/ai/assistant-chat";
import { EmailGenerator } from "@/components/ai/email-generator";
import { ProcurementSummaryCard } from "@/components/ai/procurement-summary";

const description =
  "Ask questions about suppliers, RFQs and spend, draft supplier emails and read your procurement briefing.";

export const Route = createFileRoute("/_authenticated/ai")({
  head: () => ({
    meta: [
      { title: "AI Assistant — Heath & Keane Procurement" },
      { name: "description", content: description },
      { property: "og:title", content: "AI Assistant — Heath & Keane Procurement" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AiPage,
});

function AiPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Assistant"
        description="Answers, email drafts and briefings generated from your workspace data."
      />

      <Tabs defaultValue="assistant">
        <TabsList className="bg-muted">
          <TabsTrigger value="assistant">Assistant</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>
        <TabsContent value="assistant" className="mt-6">
          <AssistantChat />
        </TabsContent>
        <TabsContent value="email" className="mt-6">
          <EmailGenerator />
        </TabsContent>
        <TabsContent value="insights" className="mt-6">
          <ProcurementSummaryCard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
