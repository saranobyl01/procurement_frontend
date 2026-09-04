import type { ReactNode } from "react";
import { BrandMark } from "./brand-mark";
import { useUiStore } from "@/stores/ui-store";

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const theme = useUiStore((s) => s.theme);

  return (
    <div className="grid h-dvh overflow-hidden lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-sidebar px-10 py-8 text-sidebar-foreground lg:flex lg:px-12">
        {/* Subtle gold radial glow for depth */}
        <div
          className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-gold/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-secondary/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative">
          <BrandMark />
        </div>
        <div className="relative max-w-md">
          <p className="text-xs font-medium tracking-[0.18em] text-gold uppercase">
            Procurement Intelligence
          </p>
          <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-tight">
            Sourcing, supplier and shipment operations in one disciplined workspace.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-sidebar-foreground/70">
            Track every RFQ from draft to award, compare supplier responses side by side, and keep
            purchase orders, documents and logistics aligned across your global supply base.
          </p>
        </div>
        <dl className="relative grid grid-cols-3 gap-6 border-t border-sidebar-foreground/15 pt-6">
          {[
            { label: "Suppliers managed", value: "1,200+" },
            { label: "Annual spend", value: "$480M" },
            { label: "Markets", value: "34" },
          ].map((stat) => (
            <div key={stat.label}>
              <dt className="text-[0.65rem] tracking-[0.12em] text-sidebar-foreground/60 uppercase">
                {stat.label}
              </dt>
              <dd className="mt-1 text-xl font-semibold text-gold">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </aside>

      <main className="flex min-h-0 flex-col overflow-y-auto bg-background">
        <div className="m-auto flex w-full max-w-sm flex-col px-5 py-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 lg:py-10">
          <div className="mb-7 flex justify-center lg:hidden">
            <BrandMark tone={theme === "dark" ? "light" : "dark"} className="items-center" />
          </div>
          <div className="text-center lg:text-left">
            <h1 className="text-[1.4rem] leading-tight font-semibold tracking-tight sm:text-2xl">
              {title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:mt-2">
              {subtitle}
            </p>
          </div>
          <div className="mt-6 sm:mt-8 lg:mt-7">{children}</div>
        </div>
      </main>
    </div>
  );
}
