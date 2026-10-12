import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Boxes,
  ChartNoAxesColumn,
  FileText,
  Files,
  LayoutDashboard,
  Moon,
  Package,
  Plus,
  Settings,
  Ship,
  Sparkles,
  Truck,
  Users,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { mockApi } from "@/mocks/api";
import { useUiStore } from "@/stores/ui-store";

const PAGES = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Suppliers", to: "/suppliers", icon: Users },
  { label: "RFQs", to: "/rfqs", icon: FileText },
  { label: "Quotations", to: "/quotations", icon: Files },
  { label: "Purchase Orders", to: "/purchase-orders", icon: Package },
  { label: "Shipments", to: "/shipments", icon: Ship },
  { label: "Inventory", to: "/inventory", icon: Boxes },
  { label: "Documents", to: "/documents", icon: Truck },
  { label: "AI Assistant", to: "/ai", icon: Sparkles },
  { label: "Reports", to: "/reports", icon: ChartNoAxesColumn },
  { label: "Settings", to: "/settings", icon: Settings },
] as const;

const ACTIONS = [
  { label: "Create new RFQ", to: "/rfqs/new" },
  { label: "Create purchase order", to: "/purchase-orders/new" },
  { label: "Record a quotation", to: "/quotations/new" },
  { label: "Book a shipment", to: "/shipments/new" },
] as const;

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const { data } = useQuery({
    queryKey: ["search-index"],
    queryFn: () => mockApi.getSearchIndex(),
    enabled: open,
    staleTime: 30_000,
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const go = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search suppliers, RFQs, orders, shipments, stock…" />
      <CommandList className="max-h-[60vh]">
        <CommandEmpty>No matching records.</CommandEmpty>
        <CommandGroup heading="Quick actions">
          {ACTIONS.map((a) => (
            <CommandItem key={a.to} value={a.label} onSelect={() => go(() => navigate({ to: a.to }))}>
              <Plus strokeWidth={1.5} />
              {a.label}
            </CommandItem>
          ))}
          <CommandItem value="Toggle dark mode theme" onSelect={() => go(toggleTheme)}>
            <Moon strokeWidth={1.5} />
            Toggle dark mode
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Pages">
          {PAGES.map((p) => (
            <CommandItem key={p.to} value={`page ${p.label}`} onSelect={() => go(() => navigate({ to: p.to }))}>
              <p.icon strokeWidth={1.5} />
              {p.label}
            </CommandItem>
          ))}
        </CommandGroup>
        {data ? (
          <>
            <CommandGroup heading="Suppliers">
              {data.suppliers.map((s) => (
                <CommandItem
                  key={s.id}
                  value={`supplier ${s.name} ${s.category} ${s.country} ${s.contactName}`}
                  onSelect={() => go(() => navigate({ to: "/suppliers" }))}
                >
                  <Users strokeWidth={1.5} />
                  <span className="truncate">{s.name}</span>
                  <CommandShortcut>{s.country}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="RFQs">
              {data.rfqs.map((r) => (
                <CommandItem
                  key={r.id}
                  value={`rfq ${r.reference} ${r.title} ${r.category}`}
                  onSelect={() => go(() => navigate({ to: "/rfqs/$id", params: { id: r.id } }))}
                >
                  <FileText strokeWidth={1.5} />
                  <span className="truncate">{r.title}</span>
                  <CommandShortcut>{r.reference}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Quotations">
              {data.quotations.map((q) => (
                <CommandItem
                  key={q.id}
                  value={`quotation ${q.reference} ${q.supplierName} ${q.rfqReference}`}
                  onSelect={() => go(() => navigate({ to: "/quotations/$id", params: { id: q.id } }))}
                >
                  <Files strokeWidth={1.5} />
                  <span className="truncate">{q.supplierName}</span>
                  <CommandShortcut>{q.reference}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Purchase orders">
              {data.purchaseOrders.map((po) => (
                <CommandItem
                  key={po.id}
                  value={`order po ${po.reference} ${po.supplierName}`}
                  onSelect={() =>
                    go(() => navigate({ to: "/purchase-orders/$id", params: { id: po.id } }))
                  }
                >
                  <Package strokeWidth={1.5} />
                  <span className="truncate">{po.supplierName}</span>
                  <CommandShortcut>{po.reference}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Shipments">
              {data.shipments.map((s) => (
                <CommandItem
                  key={s.id}
                  value={`shipment ${s.reference} ${s.trackingNumber} ${s.carrier} ${s.supplierName}`}
                  onSelect={() => go(() => navigate({ to: "/shipments/$id", params: { id: s.id } }))}
                >
                  <Ship strokeWidth={1.5} />
                  <span className="truncate">
                    {s.carrier} · {s.supplierName}
                  </span>
                  <CommandShortcut>{s.reference}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Inventory">
              {data.inventory.map((i) => (
                <CommandItem
                  key={i.id}
                  value={`inventory stock ${i.sku} ${i.name} ${i.category}`}
                  onSelect={() => go(() => navigate({ to: "/inventory/$id", params: { id: i.id } }))}
                >
                  <Boxes strokeWidth={1.5} />
                  <span className="truncate">{i.name}</span>
                  <CommandShortcut>{i.sku}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        ) : null}
      </CommandList>
    </CommandDialog>
  );
}

export function useCommandPalette() {
  return useState(false);
}
