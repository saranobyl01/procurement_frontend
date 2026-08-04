import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { mockApi } from "@/mocks/api";

export const Route = createFileRoute("/_authenticated/rfqs/")({
  head: () => ({
    meta: [
      { title: "RFQs — Heath & Keane Procurement" },
      { name: "description", content: "Track requests for quotation across suppliers, stages and due dates." },
      { property: "og:title", content: "RFQs — Heath & Keane Procurement" },
      {
        property: "og:description",
        content: "Track requests for quotation across suppliers, stages and due dates.",
      },
    ],
  }),
  component: RfqsPage,
});

function RfqsPage() {
  const query = useQuery({ queryKey: ["rfqs"], queryFn: () => mockApi.listRfqs() });

  return (
    <div className="space-y-6">
      <PageHeader title="Requests for quotation" description="Active and historic sourcing events." />
      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-xs">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/40 text-left">
            <tr className="text-xs tracking-[0.1em] text-muted-foreground uppercase">
              <th className="px-4 py-3 font-medium">Reference</th>
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Due</th>
              <th className="px-4 py-3 text-right font-medium">Responses</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {query.isLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3" colSpan={6}>
                      <Skeleton className="h-4 w-full" />
                    </td>
                  </tr>
                ))
              : query.data?.map((rfq) => (
                  <tr key={rfq.id} className="transition-colors hover:bg-muted/40">
                    <td className="px-4 py-3 font-medium">{rfq.reference}</td>
                    <td className="px-4 py-3">{rfq.title}</td>
                    <td className="px-4 py-3 text-muted-foreground">{rfq.category}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={rfq.status} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(rfq.dueDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{rfq.responses.length}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}