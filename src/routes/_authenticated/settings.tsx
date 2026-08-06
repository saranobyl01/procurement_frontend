import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { Settings } from "lucide-react";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Heath & Keane Procurement" },
      { name: "description", content: "Workspace, user and integration settings." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Workspace, users and integrations." />
      <EmptyState
        icon={Settings}
        title="Settings coming soon"
        description="Manage users, roles, integrations and notification preferences."
      />
    </div>
  );
}
