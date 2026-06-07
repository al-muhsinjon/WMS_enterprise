"use client";

import {
  ArrowLeftRight,
  BookOpen,
  Boxes,
  LayoutDashboard,
  Package,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PERMISSIONS } from "@/config/roles";
import { routes } from "@/config/routes";
import { useRbac } from "@/features/auth/hooks/use-rbac";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui.store";

const navItems = [
  {
    href: routes.dashboard,
    label: "Dashboard",
    icon: LayoutDashboard,
    permission: PERMISSIONS.DASHBOARD_VIEW,
  },
  {
    href: routes.products,
    label: "Products",
    icon: Package,
    permission: PERMISSIONS.PRODUCTS_VIEW,
  },
  {
    href: routes.inventory,
    label: "Inventory",
    icon: Boxes,
    permission: PERMISSIONS.INVENTORY_VIEW,
  },
  {
    href: routes.transactions,
    label: "Transactions",
    icon: ArrowLeftRight,
    permission: PERMISSIONS.TRANSACTIONS_VIEW,
  },
  {
    href: routes.warehouses,
    label: "Warehouses",
    icon: Warehouse,
    permission: PERMISSIONS.WAREHOUSES_VIEW,
  },
  {
    href: routes.users,
    label: "Users",
    icon: Users,
    permission: PERMISSIONS.USERS_MANAGE,
  },
  {
    href: routes.help,
    label: "Help",
    icon: BookOpen,
    permission: PERMISSIONS.DASHBOARD_VIEW,
  },
];

const TOUR_ID_MAP: Record<string, string> = {
  [routes.dashboard]: "nav-dashboard",
  [routes.products]: "nav-products",
  [routes.inventory]: "nav-inventory",
  [routes.transactions]: "nav-transactions",
  [routes.warehouses]: "nav-warehouses",
  [routes.users]: "nav-users",
  [routes.help]: "nav-help",
};

export function AppSidebar() {
  const pathname = usePathname();
  const { sidebarOpen, setSidebarOpen } = useUiStore();
  const { hasPermission } = useRbac();

  const visibleNavItems = navItems.filter((item) =>
    hasPermission(item.permission),
  );

  return (
    <>
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        data-tour="sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-card transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b px-4">
          <Link href={routes.dashboard} className="font-bold tracking-tight">
            WMS Enterprise
          </Link>
          <button
            type="button"
            className="rounded-md p-1 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {visibleNavItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                data-tour={TOUR_ID_MAP[href] ?? undefined}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
