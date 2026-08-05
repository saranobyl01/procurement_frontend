import { Link, useRouterState } from "@tanstack/react-router";
import {
  Boxes,
  ChartNoAxesColumn,
  FileText,
  Files,
  LayoutDashboard,
  Package,
  Settings,
  Ship,
  Sparkles,
  Truck,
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

const OPERATIONS = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Suppliers", url: "/suppliers", icon: Users },
  { title: "RFQs", url: "/rfqs", icon: FileText },
  { title: "Quotations", url: "/quotations", icon: Files },
  { title: "Purchase Orders", url: "/purchase-orders", icon: Package },
  { title: "Shipments", url: "/shipments", icon: Ship },
  { title: "Inventory", url: "/inventory", icon: Boxes },
] as const;

const WORKSPACE = [
  { title: "Documents", url: "/documents", icon: Truck },
  { title: "AI Assistant", url: "/ai", icon: Sparkles },
  { title: "Reports", url: "/reports", icon: ChartNoAxesColumn },
  { title: "Settings", url: "/settings", icon: Settings },
] as const;

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (url: string) => pathname === url || pathname.startsWith(`${url}/`);

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-3">
        <BrandMark
          compact={collapsed}
          className={collapsed ? "" : "[&>span]:hidden [&_img]:w-[104px]"}
        />
      </SidebarHeader>
      <SidebarContent className="pt-2">
        <SidebarGroup>
          {!collapsed ? (
            <SidebarGroupLabel className="text-[0.65rem] tracking-[0.14em] uppercase">Operations</SidebarGroupLabel>
          ) : null}
          <SidebarGroupContent>
            <SidebarMenu>
              {OPERATIONS.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <Link to={item.url}>
                      <item.icon strokeWidth={1.5} />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          {!collapsed ? (
            <SidebarGroupLabel className="text-[0.65rem] tracking-[0.14em] uppercase">Workspace</SidebarGroupLabel>
          ) : null}
          <SidebarGroupContent>
            <SidebarMenu>
              {WORKSPACE.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <Link to={item.url}>
                      <item.icon strokeWidth={1.5} />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border px-3 py-3">
        {!collapsed ? (
          <p className="text-[0.65rem] leading-relaxed text-sidebar-foreground/60">
            Preview environment — data is simulated until the API is connected.
          </p>
        ) : null}
      </SidebarFooter>
    </Sidebar>
  );
}