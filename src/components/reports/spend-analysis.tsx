import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, Receipt, TrendingUp, Wallet } from "lucide-react";
import { mockApi } from "@/mocks/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MetricCard } from "@/components/common/metric-card";
import { ErrorState } from "@/components/common/table-shell";
import { exportToCsv } from "@/lib/csv";
import { formatCurrency, formatNumber } from "@/lib/format";

const PIE_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--popover-foreground)",
};

export function SpendAnalysis() {
  const query = useQuery({ queryKey: ["reports", "spend"], queryFn: () => mockApi.getSpendAnalysis() });

  if (query.isError) {
    return <ErrorState message="We couldn't load spend data." onRetry={() => void query.refetch()} />;
  }

  const data = query.data;
  const isLoading = query.isLoading;

  return (
    <div className="space-y-6">
      <section aria-label="Spend KPIs" className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total committed spend", value: data ? formatCurrency(data.totalSpend) : null, icon: Wallet, accent: "inverse" as const, delta: "across all active POs" as const },
          { label: "Avg monthly spend", value: data ? formatCurrency(data.avgMonthlySpend) : null, icon: TrendingUp, accent: "gold" as const },
          {
            label: "Largest single PO",
            value: data?.largestPo ? `${formatCurrency(data.largestPo.total, data.largestPo.currency)} · ${data.largestPo.reference}` : null,
            icon: Receipt,
            accent: "default" as const,
          },
        ].map((kpi) => (
          <MetricCard
            key={kpi.label}
            label={kpi.label}
            icon={kpi.icon}
            accent={kpi.accent}
            loading={isLoading}
            value={kpi.value ?? undefined}
            delta={"delta" in kpi ? { text: kpi.delta!, tone: "neutral" } : undefined}
          />
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-lg border border-border bg-card p-5 shadow-xs">
          <h2 className="text-sm font-medium">Committed spend by month</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">In thousands, EUR equivalent</p>
          <div className="mt-5 h-64">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.byMonth ?? []}>
                  <defs>
                    <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="spend" stroke="var(--chart-1)" strokeWidth={2} fill="url(#spendFill)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="rounded-lg border border-border bg-card p-5 shadow-xs">
          <h2 className="text-sm font-medium">Spend by category</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Across all active purchase orders</p>
          <div className="mt-5 h-64">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data?.byCategory ?? []} dataKey="spend" nameKey="category" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2}>
                    {(data?.byCategory ?? []).map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          {data ? (
            <ul className="mt-4 space-y-1.5">
              {data.byCategory.slice(0, 5).map((c, i) => (
                <li key={c.category} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} aria-hidden="true" />
                    {c.category}
                  </span>
                  <span className="font-medium tabular-nums">{formatCurrency(c.spend)}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </article>
      </div>

      <article className="rounded-lg border border-border bg-card shadow-xs">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-sm font-medium">Top suppliers by spend</h2>
          <Button
            variant="outline"
            size="sm"
            disabled={!data}
            onClick={() =>
              exportToCsv(
                "spend-by-supplier.csv",
                (data?.bySupplier ?? []).map((s) => ({ Supplier: s.supplierName, Spend: s.spend })),
              )
            }
          >
            <Download className="mr-1.5 h-4 w-4" />
            Export CSV
          </Button>
        </div>
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-5 w-full" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
                <tr className="text-xs tracking-[0.1em] text-muted-foreground uppercase">
                  <th className="px-5 py-3 font-medium">Supplier</th>
                  <th className="px-5 py-3 text-right font-medium">Total spend</th>
                  <th className="px-5 py-3 text-right font-medium">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(data?.bySupplier ?? []).map((row) => {
                  const share = data && data.bySupplier.length ? (row.spend / data.bySupplier.reduce((s, r) => s + r.spend, 0)) * 100 : 0;
                  return (
                    <tr key={row.supplierId} className="transition-colors hover:bg-muted/40">
                      <td className="px-5 py-3 font-medium">{row.supplierName}</td>
                      <td className="px-5 py-3 text-right tabular-nums">{formatCurrency(row.spend)}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-muted-foreground">{formatNumber(share)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </div>
  );
}
