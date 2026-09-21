import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpRight, FileText, Package, Plus, Ship, Users } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { MetricCard } from "@/components/common/metric-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/table-shell";
import { mockApi } from "@/mocks/api";
import { ProcurementSummaryCard } from "@/components/ai/procurement-summary";
import type { DashboardSummary } from "@/types";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Heath & Keane Procurement" },
      {
        name: "description",
        content: "Procurement KPIs, spend trends and recent activity across your supply base.",
      },
      { property: "og:title", content: "Dashboard — Heath & Keane Procurement" },
      {
        property: "og:description",
        content: "Procurement KPIs, spend trends and recent activity across your supply base.",
      },
    ],
  }),
  component: DashboardPage,
});

const KPI_META = [
  { key: "activeSuppliers", label: "Active suppliers", icon: Users, hint: "+3 this quarter" },
  { key: "pendingRfqs", label: "Pending RFQs", icon: FileText, hint: "2 due this week" },
  { key: "openOrders", label: "Open purchase orders", icon: Package, hint: "€1.42M committed" },
  {
    key: "shipmentsInTransit",
    label: "Shipments in transit",
    icon: Ship,
    hint: "1 awaiting customs",
  },
] as const;

function DashboardPage() {
  const query = useQuery({ queryKey: ["dashboard"], queryFn: () => mockApi.getDashboardSummary() });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Procurement overview"
        description="Operational snapshot across suppliers, sourcing, orders and logistics."
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link to="/reports">View reports</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/suppliers">Add supplier</Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/rfqs/new">
                <Plus strokeWidth={1.5} />
                New RFQ
              </Link>
            </Button>
          </>
        }
      />

      {query.isError ? (
        <div className="rounded-lg border border-border bg-card">
          <ErrorState
            message="We couldn't load the dashboard."
            onRetry={() => void query.refetch()}
          />
        </div>
      ) : (
        <>
          <section
            aria-label="Key metrics"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {KPI_META.map((kpi, i) => {
              const accent =
                i === 0 ? "inverse" : i === 1 ? "gold" : i === 2 ? "default" : "muted";
              return (
                <MetricCard
                  key={kpi.key}
                  label={kpi.label}
                  icon={kpi.icon}
                  accent={accent}
                  loading={query.isLoading}
                  value={
                    query.data ? String(query.data[kpi.key as keyof DashboardSummary] as number) : undefined
                  }
                  delta={{
                    text: kpi.hint,
                    tone: i === 1 ? "up" : i === 2 ? "up" : "neutral",
                  }}
                />
              );
            })}
          </section>

          <ProcurementSummaryCard />

          <section className="grid gap-4 lg:grid-cols-3">
            <article className="rounded-lg border border-border bg-card p-5 shadow-xs lg:col-span-2">
              <h2 className="text-sm font-medium">Committed spend by month</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">In thousands, EUR equivalent</p>
              <div className="mt-5 h-64">
                {query.isLoading ? (
                  <Skeleton className="h-full w-full" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={query.data?.spendByMonth ?? []}>
                      <CartesianGrid stroke="var(--border)" vertical={false} />
                      <XAxis
                        dataKey="month"
                        stroke="var(--muted-foreground)"
                        fontSize={12}
                        tickLine={false}
                      />
                      <YAxis
                        stroke="var(--muted-foreground)"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "var(--popover)",
                          border: "1px solid var(--border)",
                          borderRadius: 8,
                          fontSize: 12,
                          color: "var(--popover-foreground)",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="spend"
                        stroke="var(--chart-1)"
                        strokeWidth={2}
                        dot={{ r: 3, fill: "var(--chart-4)" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </article>

            <article className="rounded-lg border border-border bg-card p-5 shadow-xs">
              <h2 className="text-sm font-medium">Purchase orders by status</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Current open book</p>
              <div className="mt-5 h-64">
                {query.isLoading ? (
                  <Skeleton className="h-full w-full" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={query.data?.orderStatus ?? []}
                      layout="vertical"
                      margin={{ left: 12 }}
                    >
                      <CartesianGrid stroke="var(--border)" horizontal={false} />
                      <XAxis
                        type="number"
                        stroke="var(--muted-foreground)"
                        fontSize={12}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="status"
                        stroke="var(--muted-foreground)"
                        fontSize={11}
                        width={88}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: "var(--muted)" }}
                        contentStyle={{
                          background: "var(--popover)",
                          border: "1px solid var(--border)",
                          borderRadius: 8,
                          fontSize: 12,
                          color: "var(--popover-foreground)",
                        }}
                      />
                      <Bar
                        dataKey="count"
                        fill="var(--chart-2)"
                        radius={[0, 3, 3, 0]}
                        barSize={14}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </article>
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <article className="rounded-lg border border-border bg-card shadow-xs lg:col-span-2">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <h2 className="text-sm font-medium">Recent activity</h2>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/rfqs" search={{ status: "all", q: "" }}>
                    View RFQs
                    <ArrowUpRight strokeWidth={1.5} />
                  </Link>
                </Button>
              </div>
              {query.isLoading ? (
                <div className="space-y-4 p-5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-4 w-full" />
                  ))}
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {query.data?.activity.map((entry) => (
                    <li key={entry.id} className="flex items-start gap-3 px-5 py-3.5">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-sm text-foreground">{entry.message}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {entry.actor} · {new Date(entry.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="rounded-lg border border-border bg-card p-5 shadow-xs">
              <h2 className="text-sm font-medium">RFQ pipeline</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Requests by current stage</p>
              {query.isLoading ? (
                <div className="mt-5 space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-4 w-full" />
                  ))}
                </div>
              ) : (
                <dl className="mt-5 space-y-3">
                  {query.data?.rfqFunnel.map((stage) => (
                    <div key={stage.stage} className="flex items-center gap-3">
                      <dt className="w-24 shrink-0 text-xs text-muted-foreground">{stage.stage}</dt>
                      <div className="h-1.5 min-w-0 flex-1 rounded-full bg-muted">
                        <div
                          className="h-1.5 rounded-full bg-secondary"
                          style={{ width: `${Math.min(100, stage.count * 25)}%` }}
                        />
                      </div>
                      <dd className="w-6 text-right text-xs font-medium tabular-nums">
                        {stage.count}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </article>
          </section>
        </>
      )}
    </div>
  );
}
