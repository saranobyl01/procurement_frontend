import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import {
  Boxes,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronRight,
  FileText,
  Files,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Ship,
  Sparkles,
  Users,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { BrandMark } from "./brand-mark";
import { useAuthStore } from "@/stores/auth-store";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

type NavItem = {
  title: string;
  url: string;
  icon: typeof LayoutDashboard;
  badge?: number | string;
  children?: { title: string; url: string }[];
};

const OPERATIONS: NavItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Suppliers", url: "/suppliers", icon: Users },
  {
    title: "RFQs",
    url: "/rfqs",
    icon: FileText,
    children: [
      { title: "All RFQs", url: "/rfqs" },
      { title: "New RFQ", url: "/rfqs/new" },
    ],
  },
  { title: "Quotations", url: "/quotations", icon: Files },
  { title: "Purchase Orders", url: "/purchase-orders", icon: Package },
  { title: "Shipments", url: "/shipments", icon: Ship },
  { title: "Inventory", url: "/inventory", icon: Boxes },
];

const WORKSPACE: NavItem[] = [
  { title: "Documents", url: "/documents", icon: FolderOpen },
  { title: "AI Assistant", url: "/ai", icon: Sparkles },
  { title: "Reports", url: "/reports", icon: ChartNoAxesColumn },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const clearSession = useAuthStore((s) => s.clearSession);
  const queryClient = useQueryClient();
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  const isActive = (url: string) => pathname === url || pathname.startsWith(`${url}/`);

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    clearSession();
    toast.success("Signed out");
    navigate({ to: "/auth", replace: true });
  }

  const renderItem = (item: NavItem) => {
    const active = isActive(item.url);
    const hasChildren = !!item.children?.length;
    const isOpen = openGroup === item.url;

    if (hasChildren) {
      return (
        <SidebarMenuItem key={item.url}>
          <SidebarMenuButton
            asChild
            isActive={active}
            tooltip={item.title}
            onClick={() => setOpenGroup(isOpen ? null : item.url)}
          >
            <button type="button" className="w-full">
              <item.icon strokeWidth={1.5} />
              <span>{item.title}</span>
              {isOpen ? (
                <ChevronDown
                  className="ml-auto h-3.5 w-3.5 text-sidebar-foreground/40"
                  strokeWidth={2}
                />
              ) : (
                <ChevronRight
                  className="ml-auto h-3.5 w-3.5 text-sidebar-foreground/40"
                  strokeWidth={2}
                />
              )}
            </button>
          </SidebarMenuButton>
          {isOpen && !collapsed ? (
            <div className="mt-0.5 flex flex-col gap-0.5">
              {item.children!.map((child) => (
                <SidebarMenuButton
                  key={child.url}
                  asChild
                  isActive={isActive(child.url)}
                  size="sm"
                  className="pl-9"
                >
                  <Link to={child.url}>{child.title}</Link>
                </SidebarMenuButton>
              ))}
            </div>
          ) : null}
        </SidebarMenuItem>
      );
    }

    return (
      <SidebarMenuItem key={item.url}>
        <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
          <Link to={item.url}>
            <item.icon strokeWidth={1.5} />
            <span>{item.title}</span>
            {item.badge ? (
              <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-sidebar-primary/20 px-1.5 text-[10px] font-medium text-sidebar-primary">
                {item.badge}
              </span>
            ) : null}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-3">
        <BrandMark
          compact={collapsed}
          className={collapsed ? "" : "[&>span]:hidden [&_img]:w-[104px]"}
        />
      </SidebarHeader>
      <SidebarContent className="pt-3">
        <SidebarGroup>
          {!collapsed ? (
            <SidebarGroupLabel className="px-3 text-[0.65rem] font-medium tracking-[0.16em] text-sidebar-foreground/50 uppercase">
              Operations
            </SidebarGroupLabel>
          ) : null}
          <SidebarGroupContent>
            <SidebarMenu>{OPERATIONS.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          {!collapsed ? (
            <SidebarGroupLabel className="px-3 text-[0.65rem] font-medium tracking-[0.16em] text-sidebar-foreground/50 uppercase">
              Workspace
            </SidebarGroupLabel>
          ) : null}
          <SidebarGroupContent>
            <SidebarMenu>{WORKSPACE.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border px-3 py-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={isActive("/settings")} tooltip="Settings">
              <Link to="/settings">
                <Settings strokeWidth={1.5} />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Sign out" onClick={() => void handleSignOut()}>
              <LogOut strokeWidth={1.5} />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        {!collapsed ? (
          <p className="mt-3 px-2 text-[0.65rem] leading-relaxed text-sidebar-foreground/40">
            Preview environment — data is simulated until the API is connected.
          </p>
        ) : null}
      </SidebarFooter>
    </Sidebar>
  );
}
