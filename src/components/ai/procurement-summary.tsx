import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Copy, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { generateProcurementSummary } from "@/mocks/ai";
import { AiDisclaimer } from "./ai-markdown";

export function ProcurementSummaryCard({ compact = false }: { compact?: boolean }) {
  const query = useQuery({ queryKey: ["ai", "summary"], queryFn: () => generateProcurementSummary() });
  const summary = query.data;

  async function copy() {
    if (!summary) return;
    await navigator.clipboard.writeText(
      [summary.headline, "", ...summary.sections.map((s) => `${s.title}: ${s.body}`)].join("\n"),
    );
    toast.success("Summary copied to clipboard");
  }

  return (
    <Card className="border-gold/30">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-gold" strokeWidth={1.5} />
          AI procurement summary
        </CardTitle>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Regenerate
          </Button>
          <Button variant="ghost" size="sm" onClick={() => void copy()} disabled={!summary}>
            <Copy className="mr-1.5 h-3.5 w-3.5" />
            Copy
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {query.isLoading || !summary ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </div>
        ) : (
          <>
            <p className="font-display text-lg leading-snug">{summary.headline}</p>
            <div className={compact ? "space-y-3" : "grid gap-3 md:grid-cols-2"}>
              {summary.sections.map((section) => (
                <div
                  key={section.title}
                  className={`rounded-lg border p-4 ${
                    section.tone === "warning"
                      ? "border-warning/30 bg-warning/5"
                      : section.tone === "positive"
                        ? "border-success/30 bg-success/5"
                        : "border-border bg-muted/30"
                  }`}
                >
                  <p className="text-xs font-medium uppercase text-muted-foreground">{section.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed">{section.body}</p>
                  {section.href ? (
                    <Link
                      to={section.href}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-gold hover:underline"
                    >
                      {section.linkLabel ?? "Open"}
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  ) : null}
                </div>
              ))}
            </div>
            <AiDisclaimer />
          </>
        )}
      </CardContent>
    </Card>
  );
}
