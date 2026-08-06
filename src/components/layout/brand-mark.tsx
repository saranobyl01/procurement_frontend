import { cn } from "@/lib/utils";
// import monogram from "@/assets/hk-monogram.png.asset.json";
// import wordmarkLight from "@/assets/hk-wordmark-light.png.asset.json";
// import wordmarkDark from "@/assets/hk-wordmark-dark.png.asset.json";
import monogram from "@/assets/hk-monogram.png";
import wordmarkLight from "@/assets/hk-wordmark-light.png";
import wordmarkDark from "@/assets/hk-wordmark-dark.png";

export function BrandMark({
  compact = false,
  tone = "light",
  className,
}: {
  compact?: boolean;
  /** "light" = cream wordmark for navy surfaces, "dark" = navy wordmark for warm-white surfaces. */
  tone?: "light" | "dark";
  className?: string;
}) {
  if (compact) {
    return (
      <div className={cn("flex items-center", className)}>
        <img
          src={monogram.url}
          alt="Heath &amp; Keane"
          width={32}
          height={32}
          className="h-8 w-8 shrink-0 rounded-md object-cover"
        />
      </div>
    );
  }

  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <img
        src={tone === "dark" ? wordmarkDark.url : wordmarkLight.url}
        alt="Heath &amp; Keane"
        width={778}
        height={324}
        className="h-auto w-[132px] max-w-full object-contain"
      />
      <span
        className={cn(
          "truncate text-[0.6rem] tracking-[0.22em] uppercase",
          tone === "dark" ? "text-muted-foreground" : "text-gold/80",
        )}
      >
        Procurement
      </span>
    </div>
  );
}
