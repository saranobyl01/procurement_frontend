import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Accent = "default" | "gold" | "muted" | "inverse";

const ACCENTS: Record<
  Accent,
  { surface: string; iconTile: string; icon: string; hairline: string }
> = {
  default: {
    surface: "border-border bg-card shadow-sm",
    iconTile: "border-gold/30 bg-gold/10",
    icon: "text-gold-foreground dark:text-gold",
    hairline: "before:bg-gold",
  },
  gold: {
    surface: "border-gold/30 bg-card shadow-sm",
    iconTile: "border-gold/40 bg-gold/15",
    icon: "text-gold-foreground dark:text-gold",
    hairline: "before:bg-gold",
  },
  muted: {
    surface: "border-border/70 bg-muted/40 shadow-none",
    iconTile: "border-border bg-background/60",
    icon: "text-muted-foreground",
    hairline: "before:bg-muted-foreground/50",
  },
  inverse: {
    surface: "border-transparent bg-sidebar text-sidebar-foreground shadow-lg shadow-sidebar/25",
    iconTile: "border-white/15 bg-white/10",
    icon: "text-gold",
    hairline: "before:bg-gold",
  },
};

export function MetricCard({
  label,
  icon: Icon,
  value,
  hint,
  delta,
  accent = "default",
  loading = false,
  className,
}: {
  label: string;
  icon: LucideIcon;
  value?: string | null | undefined;
  hint?: string | undefined;
  delta?: { text: string; tone?: "up" | "down" | "neutral" | undefined } | undefined;
  accent?: Accent;
  loading?: boolean;
  className?: string;
}) {
  const a = ACCENTS[accent];

  const DeltaIcon =
    delta?.tone === "up" ? ArrowUpRight : delta?.tone === "down" ? ArrowDownRight : null;
  const deltaTone = cn(
    delta?.tone === "up" && "text-success",
    delta?.tone === "down" && "text-destructive",
    (!delta?.tone || delta.tone === "neutral") && "text-muted-foreground",
    accent === "inverse" && "text-gold",
  );

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-xl p-5 before:absolute before:inset-y-4 before:left-0 before:w-[3px] before:rounded-r-full before:content-['']",
        accent !== "muted" && "surface-halo",
        a.surface,
        a.hairline,
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-muted-foreground">
          {label}
        </p>
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
            a.iconTile,
          )}
        >
          <Icon className={cn("h-[18px] w-[18px]", a.icon)} strokeWidth={1.5} aria-hidden="true" />
        </span>
      </div>

      {loading ? (
        <Skeleton className="mt-4 h-8 w-3/4" />
      ) : (
        <p className="mt-3 font-display text-[1.45rem] leading-tight font-semibold tracking-tight tabular-nums">
          {value}
        </p>
      )}

      <div className="mt-3 flex min-h-4 items-center gap-2 text-xs">
        {delta ? (
          <span
            className={cn("inline-flex items-center gap-1 font-medium tabular-nums", deltaTone)}
          >
            {DeltaIcon ? (
              <DeltaIcon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            ) : null}
            {delta.text}
          </span>
        ) : null}
        {hint ? (
          <span
            className={cn(
              "truncate",
              accent === "inverse" ? "text-sidebar-foreground/70" : "text-muted-foreground",
            )}
          >
            {hint}
          </span>
        ) : null}
      </div>
    </article>
  );
}

export type { Accent };