"use client";

import { usePathname } from "next/navigation";
import type { Permission, UserRole } from "@/config/roles";
import { canAccessRoute } from "@/lib/auth/rbac";
import { useAuthStore } from "@/stores/auth.store";

export function useRbac() {
  const pathname = usePathname();
  const { role, hasPermission, hasRole } = useAuthStore();

  return {
    role,
    hasPermission: (permission: Permission) => hasPermission(permission),
    hasRole: (roles: UserRole[]) => hasRole(roles),
    canAccessCurrentRoute: () => canAccessRoute(role, pathname),
    canAccessRoute: (route: string) => canAccessRoute(role, route),
  };
}
