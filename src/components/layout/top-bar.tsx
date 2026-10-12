import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Bell, ChevronDown, LogOut, Moon, Search, Sun, User as UserIcon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useState } from "react";
import { CommandPalette } from "./command-palette";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";

const NOTIFICATIONS = [
  {
    id: "n1",
    title: "Quote received",
    body: "Perth Mining Supplies responded to RFQ-2026-0041",
    time: "12m ago",
  },
  {
    id: "n2",
    title: "Shipment update",
    body: "SHP-2291 cleared customs at Hamburg",
    time: "2h ago",
  },
  {
    id: "n3",
    title: "Order accepted",
    body: "PO-2026-0188 accepted by Kanto Precision",
    time: "Yesterday",
  },
];

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/suppliers": "Suppliers",
  "/rfqs": "RFQs",
  "/quotations": "Quotations",
  "/purchase-orders": "Purchase Orders",
  "/shipments": "Shipments",
  "/inventory": "Inventory",
  "/documents": "Documents",
  "/ai": "AI Assistant",
  "/reports": "Reports",
  "/settings": "Settings",
};

export function TopBar() {
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const { theme, toggleTheme } = useUiStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [paletteOpen, setPaletteOpen] = useState(false);

  const pageTitle =
    Object.entries(PAGE_TITLES).find(
      ([url]) => pathname === url || pathname.startsWith(`${url}/`),
    )?.[1] ?? "Workspace";

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    clearSession();
    toast.success("Signed out");
    navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-3 backdrop-blur-md sm:px-5">
      <SidebarTrigger className="shrink-0" aria-label="Toggle navigation" />
      <div className="flex min-w-0 items-center gap-2 text-sm">
        <span className="hidden truncate text-muted-foreground sm:inline">
          {user?.company ?? "Heath & Keane"}
        </span>
        <span className="hidden text-muted-foreground/40 sm:inline">/</span>
        <span className="truncate font-medium text-foreground">{pageTitle}</span>
      </div>
      <div className="hidden min-w-0 flex-1 md:block">
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          aria-label="Open search"
          className="flex h-9 w-full max-w-md items-center gap-2 rounded-md border border-input bg-muted/40 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted"
        >
          <Search className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          <span className="truncate">Search suppliers, RFQs, orders…</span>
          <kbd className="ml-auto rounded border border-border bg-background px-1.5 py-0.5 font-sans text-[0.65rem]">
            Ctrl K
          </kbd>
        </button>
      </div>
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <div className="ml-auto flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setPaletteOpen(true)}
          aria-label="Search"
        >
          <Search strokeWidth={1.5} />
        </Button>
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle dark mode">
          {theme === "dark" ? <Sun strokeWidth={1.5} /> : <Moon strokeWidth={1.5} />}
        </Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
              <Bell strokeWidth={1.5} />
              <span
                className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-gold"
                aria-hidden="true"
              />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-[calc(100vw-2rem)] max-w-80 p-0">
            <div className="border-b border-border px-4 py-3">
              <p className="text-sm font-medium">Notifications</p>
            </div>
            <ul className="divide-y divide-border">
              {NOTIFICATIONS.map((n) => (
                <li key={n.id} className="px-4 py-3">
                  <p className="text-sm font-medium text-foreground">{n.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>
                  <p className="mt-1 text-[0.7rem] text-muted-foreground/80">{n.time}</p>
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-9 gap-2 px-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-[0.7rem] font-semibold text-primary-foreground">
                {user?.avatarInitials ?? "HK"}
              </span>
              <span className="hidden text-left leading-tight sm:block">
                <span className="block max-w-[9rem] truncate text-xs font-medium">
                  {user?.name}
                </span>
                <span className="block text-[0.65rem] text-muted-foreground capitalize">
                  {user?.role}
                </span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <p className="text-sm font-medium">{user?.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/settings">
                <UserIcon strokeWidth={1.5} />
                Profile & settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => void handleSignOut()}>
              <LogOut strokeWidth={1.5} />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
