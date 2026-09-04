import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Search, FileText } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { EmptyState } from "@/components/common/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { mockApi } from "@/mocks/api";
import { RFQ_STATUSES, type RfqStatus } from "@/types";

const ALL_STATUSES = ["all", ...RFQ_STATUSES] as const;

export const Route = createFileRoute("/_authenticated/rfqs/")({
  validateSearch: (search) => {
    const rawStatus = search["status"];
    const status = ALL_STATUSES.includes(rawStatus as (typeof ALL_STATUSES)[number]) ? (rawStatus as RfqStatus | "all") : "all";
    const q = typeof search["q"] === "string" ? search["q"] : "";
    return { status, q };
  },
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

const STATUS_LABELS: Record<"all" | RfqStatus, string> = {
  all: "All",
  draft: "Draft",
  sent: "Sent",
  viewed: "Viewed",
  responded: "Responded",
  closed: "Closed",
};

function RfqsPage() {
  const { status, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [search, setSearch] = useState(q);
  const debouncedSearch = useDebouncedValue(search, 250);

  const query = useQuery({
    queryKey: ["rfqs", { status, search: debouncedSearch }],
    queryFn: () => mockApi.listRfqs({ status, search: debouncedSearch }),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Requests for quotation"
        description="Active and historic sourcing events."
        actions={
          <Button asChild>
            <Link to="/rfqs/new">
              <Plus className="mr-1.5 h-4 w-4" />
              New RFQ
            </Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs className="min-w-0"
          value={status}
          onValueChange={(value) => navigate({ search: { ...Route.useSearch(), status: value as "all" | RfqStatus } })}
        >
          <TabsList>
            {(Object.keys(STATUS_LABELS) as ("all" | RfqStatus)[]).map((key) => (
              <TabsTrigger key={key} value={key}>
                {STATUS_LABELS[key]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search reference, title or category"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-xs">
        <table className="w-full min-w-[780px] text-sm">
          <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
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
                    <td className="px-4 py-3 font-medium">
                      <Link to="/rfqs/$id" params={{ id: rfq.id }} className="text-foreground hover:text-primary">
                        {rfq.reference}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link to="/rfqs/$id" params={{ id: rfq.id }} className="text-foreground hover:text-primary">
                        {rfq.title}
                      </Link>
                    </td>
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

      {query.data?.length === 0 && !query.isLoading ? (
        <EmptyState
          icon={FileText}
          title="No RFQs found"
          description={
            status === "all"
              ? "Create your first sourcing event to get started."
              : `No RFQs with status "${STATUS_LABELS[status as "all" | RfqStatus]}".`
          }
          action={
            <Button asChild>
              <Link to="/rfqs/new">
                <Plus className="mr-1.5 h-4 w-4" />
                New RFQ
              </Link>
            </Button>
          }
        />
      ) : null}
    </div>
  );
}
