import { useQuery } from "@tanstack/react-query";
import { Sparkles, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { analyseQuotes } from "@/mocks/ai";
import { formatCurrency, formatPercent } from "@/lib/format";
import { AiDisclaimer, AiMarkdown } from "./ai-markdown";

export function QuoteAnalysisPanel({ rfqId }: { rfqId: string }) {
  const query = useQuery({ queryKey: ["ai", "quotes", rfqId], queryFn: () => analyseQuotes(rfqId) });

  if (query.isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">AI analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const analysis = query.data;
  if (!analysis) return null;

  return (
    <Card className="border-gold/30">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-gold" strokeWidth={1.5} />
          AI analysis
        </CardTitle>
        <Badge variant="secondary" className="bg-gold/10 text-gold border-gold/30">
          Price spread {formatPercent(analysis.priceSpreadPct)}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-lg border border-gold/25 bg-gold/5 p-4">
          <AiMarkdown content={analysis.recommendation} />
        </div>

        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-gold/20 bg-muted/50 text-left">
              <tr className="text-xs uppercase text-muted-foreground">
                <th className="px-4 py-3 font-medium">Rank</th>
                <th className="px-4 py-3 font-medium">Supplier</th>
                <th className="px-4 py-3 font-medium text-right">Total</th>
                <th className="px-4 py-3 font-medium text-right">Lead time</th>
                <th className="px-4 py-3 font-medium text-right">On time</th>
                <th className="px-4 py-3 font-medium text-right">Score</th>
                <th className="px-4 py-3 font-medium">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {analysis.ranked.map((row, index) => (
                <tr
                  key={row.supplierId}
                  className={row.supplierId === analysis.recommendedSupplierId ? "bg-gold/5" : ""}
                >
                  <td className="px-4 py-3 tabular-nums">{index + 1}</td>
                  <td className="px-4 py-3 font-medium">{row.supplierName}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatCurrency(row.totalPrice, analysis.currency)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{row.leadTimeDays} days</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {row.onTimeRate ? formatPercent(row.onTimeRate) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-medium">{row.score}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="space-y-2">
          {analysis.insights.map((insight) => (
            <li key={insight} className="flex gap-2 text-sm text-muted-foreground">
              <TrendingUp className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={1.5} />
              <span>{insight}</span>
            </li>
          ))}
        </ul>

        <div className="rounded-lg border border-border bg-muted/40 p-4">
          <p className="text-xs font-medium uppercase text-muted-foreground">Next step</p>
          <p className="mt-1 text-sm">{analysis.nextStep}</p>
        </div>

        <AiDisclaimer />
      </CardContent>
    </Card>
  );
}
