import { cn } from "@/lib/utils";

const TONES = {
  neutral: "border-border bg-muted text-muted-foreground",
  info: "border-secondary/25 bg-secondary/10 text-secondary",
  gold: "border-gold/40 bg-gold/12 text-gold-foreground dark:text-gold",
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  danger: "border-destructive/30 bg-destructive/10 text-destructive",
} as const;

type Tone = keyof typeof TONES;

const STATUS_TONES: Record<string, Tone> = {
  draft: "neutral",
  sent: "info",
  viewed: "gold",
  responded: "success",
  closed: "neutral",
  pending: "warning",
  awarded: "success",
  rejected: "danger",
  confirmed: "info",
  "in production": "info",
  in_production: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "danger",
  accepted: "success",
  preparing: "neutral",
  "picked up": "info",
  picked_up: "info",
  "at port": "info",
  "in transit": "info",
  in_transit: "info",
  customs: "warning",
  "out for delivery": "warning",
  out_for_delivery: "warning",
  exception: "danger",
  booked: "info",
  valid: "success",
  expiring: "warning",
  expired: "danger",
  active: "success",
  inactive: "neutral",
  overdue: "danger",
  in_stock: "success",
  low_stock: "warning",
  out_of_stock: "danger",
  discontinued: "neutral",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const tone = STATUS_TONES[status.toLowerCase()] ?? "neutral";
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        TONES[tone],
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {label}
    </span>
  );
}
