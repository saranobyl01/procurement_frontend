import { cn } from "@/lib/utils";

export function BrandMark({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-gold/50 text-[0.7rem] font-semibold tracking-[0.08em] text-gold"
      >
        HK
      </span>
      {!compact ? (
        <span className="min-w-0 leading-tight">
          <span className="font-display block truncate text-sm font-semibold tracking-wide">Heath &amp; Keane</span>
          <span className="block truncate text-[0.65rem] tracking-[0.14em] text-muted-foreground uppercase">
            Procurement
          </span>
        </span>
      ) : null}
    </div>
  );
}