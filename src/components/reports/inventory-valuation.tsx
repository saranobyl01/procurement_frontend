import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download } from "lucide-react";
import { mockApi } from "@/mocks/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/common/status-badge";
import { ErrorState } from "@/components/common/table-shell";
import { exportToCsv } from "@/lib/csv";
import { formatCurrency } from "@/lib/format";

const STATUS_COLORS: Record<string, string> = {
  in_stock: "var(--chart-2)",
  low_stock: "var(--chart-4)",
  out_of_stock: "var(--chart-1)",
  discontinued: "var(--muted-foreground)",
};

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--popover-foreground)",
};

export function InventoryValuation() {
  const query = useQuery({ queryKey: ["reports", "inventory-valuation"], queryFn: () => mockApi.getInventoryValuation() });

  if (query.isError) {
    return <ErrorState message="We couldn't load inventory valuation." onRetry={() => void query.refetch()} />;
  }

  const data = query.data;
  const isLoading = query.isLoading;

  return (
    <div className="space-y-6">
      <section aria-label="Inventory KPIs" className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-lg border border-border bg-card p-5 shadow-xs">
          <p className="text-xs tracking-[0.1em] text-muted-foreground uppercase">Total stock value</p>
          {isLoading ? <Skeleton className="mt-3 h-7 w-32" /> : <p className="font-display mt-3 text-xl font-semibold tabular-nums">{formatCurrency(data?.totalValue ?? 0)}</p>}
        </article>
        <article className="rounded-lg border border-border bg-card p-5 shadow-xs">
          <p className="text-xs tracking-[0.1em] text-muted-foreground uppercase">Low / out of stock</p>
          {isLoading ? <Skeleton className="mt-3 h-7 w-12" /> : <p className="font-display mt-3 text-xl font-semibold tabular-nums">{data?.lowStockCount ?? 0}</p>}
        </article>
        <article className="rounded-lg border border-border bg-card p-5 shadow-xs">
          <p className="text-xs tracking-[0.1em] text-muted-foreground uppercase">Stock categories</p>
          {isLoading ? <Skeleton className="mt-3 h-7 w-12" /> : <p className="font-display mt-3 text-xl font-semibold tabular-nums">{data?.byCategory.length ?? 0}</p>}
        </article>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-lg border border-border bg-card p-5 shadow-xs">
          <h2 className="text-sm font-medium">Stock value by category</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Quantity × unit cost</p>
          <div className="mt-5 h-64">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.byCategory ?? []} layout="vertical" margin={{ left: 12 }}>
                  <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} />
                  <YAxis type="category" dataKey="category" stroke="var(--muted-foreground)" fontSize={11} width={88} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={tooltipStyle} formatter={(value: number) => formatCurrency(value)} />
                  <Bar dataKey="value" fill="var(--chart-1)" radius={[0, 3, 3, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="rounded-lg border border-border bg-card p-5 shadow-xs">
          <h2 className="text-sm font-medium">Stock status breakdown</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Items by availability state</p>
          <div className="mt-5 h-64">
            {isLoading ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data?.statusCounts ?? []} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2}>
                    {(data?.statusCounts ?? []).map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? "var(--muted)"} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          {data ? (
            <ul className="mt-4 space-y-1.5">
              {data.statusCounts.map((s) => (
                <li key={s.status} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span className="h-2 w-2 rounded-full" style={{ background: STATUS_COLORS[s.status] ?? "var(--muted)" }} aria-hidden="true" />
                    {s.status.replace("_", " ")}
                  </span>
                  <span className="font-medium tabular-nums">{s.count}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </article>
      </div>

      <article className="rounded-lg border border-border bg-card shadow-xs">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-sm font-medium">Reorder alerts</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Items at or below reorder point</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={!data?.lowStock.length}
            onClick={() =>
              exportToCsv(
                "inventory-reorder-alerts.csv",
                (data?.lowStock ?? []).map((i) => ({
                  SKU: i.sku,
                  Name: i.name,
                  Quantity: i.quantity,
                  "Reorder point": i.reorderPoint,
                  "Suggested reorder": i.reorderQuantity,
                  Unit: i.unit,
                  Status: i.status,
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
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-5 w-full" />
            ))}
          </div>
        ) : (data?.lowStock ?? []).length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-muted-foreground">All inventory items are above their reorder points.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/40 text-left">
                <tr className="text-xs tracking-[0.1em] text-muted-foreground uppercase">
                  <th className="px-5 py-3 font-medium">SKU</th>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 text-right font-medium">On hand</th>
                  <th className="px-5 py-3 text-right font-medium">Reorder point</th>
                  <th className="px-5 py-3 text-right font-medium">Suggested qty</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(data?.lowStock ?? []).map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-muted/40">
                    <td className="px-5 py-3 font-medium">{item.sku}</td>
                    <td className="px-5 py-3">{item.name}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{item.quantity} {item.unit}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-muted-foreground">{item.reorderPoint} {item.unit}</td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums">{item.reorderQuantity} {item.unit}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={item.status} />
                    </td>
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
