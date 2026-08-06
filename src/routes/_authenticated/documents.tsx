import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/documents")({
  head: () => ({
    meta: [
      { title: "Documents — Heath & Keane Procurement" },
      { name: "description", content: "Store, search and share procurement documents." },
    ],
  }),
  component: DocumentsPage,
});

function DocumentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Documents" description="Contract, certificate and invoice repository." />
      <EmptyState
        icon={FileText}
        title="Document hub coming soon"
        description="Upload, tag and search certificates, contracts and invoices."
      />
    </div>
  );
}
