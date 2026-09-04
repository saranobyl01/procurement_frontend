import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, ArrowUpDown } from "lucide-react";
import { mockApi } from "@/mocks/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/common/status-badge";
import { ErrorState } from "@/components/common/table-shell";
import { exportToCsv } from "@/lib/csv";
import { formatCurrency } from "@/lib/format";
import type { SupplierScorecardRow } from "@/types";

type SortKey = "supplierName" | "rating" | "onTimeRate" | "openOrders" | "totalSpend" | "responseCount";

export function SupplierScorecard() {
  const query = useQuery({ queryKey: ["reports", "supplier-scorecard"], queryFn: () => mockApi.getSupplierScorecard() });
  const [sortKey, setSortKey] = useState<SortKey>("totalSpend");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  if (query.isError) {
    return <ErrorState message="We couldn't load supplier scorecards." onRetry={() => void query.refetch()} />;
  }

  const rows = query.data ?? [];
  const sorted = [...rows].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
    return sortDir === "asc" ? cmp : -cmp;
  });

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const Th = ({ label, sortKey: key }: { label: string; sortKey: SortKey }) => (
    <th className="px-4 py-3 font-medium">
      <button
        type="button"
        onClick={() => toggleSort(key)}
        className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
      >
        {label}
        <ArrowUpDown className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
      </button>
    </th>
  );

  return (
    <article className="rounded-lg border border-border bg-card shadow-xs">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h2 className="text-sm font-medium">Supplier scorecard</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Performance, spend and responsiveness by supplier</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={rows.length === 0}
          onClick={() =>
            exportToCsv(
              "supplier-scorecard.csv",
              rows.map((r: SupplierScorecardRow) => ({
                Supplier: r.supplierName,
                Category: r.category,
                Rating: r.rating,
                "On-time %": r.onTimeRate,
                "Open orders": r.openOrders,
                "Total spend": r.totalSpend,
                "RFQ responses": r.responseCount,
                Status: r.status,
              })),
            )
          }
        >
          <Download className="mr-1.5 h-4 w-4" />
          Export CSV
        </Button>
      </div>
      {query.isLoading ? (
        <div className="space-y-3 p-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gold/20 bg-gradient-to-b from-muted/70 to-muted/40 text-left">
              <tr className="text-xs tracking-[0.1em] text-muted-foreground uppercase">
                <Th label="Supplier" sortKey="supplierName" />
                <th className="px-4 py-3 font-medium">Category</th>
                <Th label="Rating" sortKey="rating" />
                <Th label="On-time %" sortKey="onTimeRate" />
                <Th label="Open orders" sortKey="openOrders" />
                <Th label="Total spend" sortKey="totalSpend" />
                <Th label="RFQ responses" sortKey="responseCount" />
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sorted.map((row) => (
                <tr key={row.supplierId} className="transition-colors hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{row.supplierName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.category}</td>
                  <td className="px-4 py-3 tabular-nums">{row.rating.toFixed(1)} ★</td>
                  <td className="px-4 py-3 tabular-nums">{row.onTimeRate}%</td>
                  <td className="px-4 py-3 tabular-nums">{row.openOrders}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatCurrency(row.totalSpend)}</td>
                  <td className="px-4 py-3 tabular-nums">{row.responseCount}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}
