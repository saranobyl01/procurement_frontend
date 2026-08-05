import type { ReactNode } from "react";
import { BrandMark } from "./brand-mark";

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="hidden flex-col justify-between bg-primary px-12 py-12 text-primary-foreground lg:flex">
        <BrandMark />
        <div className="max-w-md">
          <p className="text-xs tracking-[0.18em] text-gold uppercase">Procurement Intelligence</p>
          <h2 className="font-display mt-4 text-3xl leading-tight font-semibold">
            Sourcing, supplier and shipment operations in one disciplined workspace.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-primary-foreground/70">
            Track every RFQ from draft to award, compare supplier responses side by side, and keep purchase orders,
            documents and logistics aligned across your global supply base.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-6 border-t border-primary-foreground/15 pt-6">
          {[
            { label: "Suppliers managed", value: "1,200+" },
            { label: "Annual spend", value: "$480M" },
            { label: "Markets", value: "34" },
          ].map((stat) => (
            <div key={stat.label}>
              <dt className="text-[0.65rem] tracking-[0.12em] text-primary-foreground/60 uppercase">{stat.label}</dt>
              <dd className="font-display mt-1 text-xl font-semibold text-gold">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </aside>

      <main className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <BrandMark tone="dark" />
          </div>
          <h1 className="font-display mt-8 text-2xl font-semibold tracking-tight lg:mt-0">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}