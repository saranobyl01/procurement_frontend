import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Download, Percent, PiggyBank, Timer } from "lucide-react";
import { mockApi } from "@/mocks/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MetricCard } from "@/components/common/metric-card";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/table-shell";
import { exportToCsv } from "@/lib/csv";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--popover-foreground)",
};

export function SourcingAnalytics() {
  const query = useQuery({ queryKey: ["reports", "sourcing"], queryFn: () => mockApi.getSourcingAnalytics() });

  if (query.isError) {
    return <ErrorState message="We couldn't load sourcing analytics." onRetry={() => void query.refetch()} />;
  }

  const data = query.data;
  const isLoading = query.isLoading;

  return (
    <div className="space-y-6">
      <section aria-label="Sourcing KPIs" className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "RFQ response rate", value: data ? formatPercent(data.responseRate) : null, icon: Percent, accent: "inverse" as const },
          { label: "Avg sourcing window", value: data ? `${formatNumber(Math.round(data.avgSourcingWindowDays))} days` : null, icon: Timer, accent: "gold" as const },
          { label: "Total savings realised", value: data ? formatCurrency(data.totalSavings) : null, icon: PiggyBank, accent: "default" as const },
        ].map((kpi) => (
          <MetricCard
            key={kpi.label}
            label={kpi.label}
            icon={kpi.icon}
            accent={kpi.accent}
            loading={isLoading}
            value={kpi.value ?? undefined}
          />
        ))}
      </section>

      <article className="rounded-lg border border-border bg-card p-5 shadow-xs">
        <h2 className="text-sm font-medium">RFQ pipeline by stage</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">Requests by current status</p>
        <div className="mt-5 h-56">
          {isLoading ? (
            <Skeleton className="h-full w-full" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.funnel ?? []} margin={{ left: 12 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="stage" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="var(--chart-2)" radius={[3, 3, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </article>

      <article className="rounded-lg border border-border bg-card shadow-xs">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-sm font-medium">Savings realised</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Target price vs awarded quote per RFQ</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={!data?.savings.length}
            onClick={() =>
              exportToCsv(
                "sourcing-savings.csv",
                (data?.savings ?? []).map((s) => ({
                  RFQ: s.rfqReference,
                  Title: s.title,
                  "Target total": s.targetTotal,
                  "Awarded total": s.awardedTotal,
                  Savings: s.savings,
                  "Savings %": s.savingsPct.toFixed(1),
                  Currency: s.currency,
                })),
              )
            }
          >
            <Download className="mr-1.5 h-4 w-4" />
            Export CSV
          </Button>
        </div>
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-5 w-full" />
            ))}
          </div>
        ) : (data?.savings ?? []).length === 0 ? (
          <EmptyState
            icon={PiggyBank}
            title="No awarded quotations yet"
            description="Once quotations are awarded you'll see the savings realised against target prices here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
                <tr className="text-xs tracking-[0.1em] text-muted-foreground uppercase">
                  <th className="px-5 py-3 font-medium">RFQ</th>
                  <th className="px-5 py-3 font-medium">Title</th>
                  <th className="px-5 py-3 text-right font-medium">Target</th>
                  <th className="px-5 py-3 text-right font-medium">Awarded</th>
                  <th className="px-5 py-3 text-right font-medium">Savings</th>
                  <th className="px-5 py-3 text-right font-medium">Savings %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(data?.savings ?? []).map((row) => (
                  <tr key={row.rfqId} className="transition-colors hover:bg-muted/40">
                    <td className="px-5 py-3 font-medium">{row.rfqReference}</td>
                    <td className="px-5 py-3 text-muted-foreground">{row.title}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{formatCurrency(row.targetTotal, row.currency)}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{formatCurrency(row.awardedTotal, row.currency)}</td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums text-success">
                      {row.savings >= 0 ? "+" : ""}
                      {formatCurrency(row.savings, row.currency)}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums">{formatPercent(row.savingsPct)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </div>
  );
}
