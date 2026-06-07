"use client";

import type { ReactNode } from "react";
import type { Permission, UserRole } from "@/config/roles";
import { useRbac } from "../hooks/use-rbac";

interface RoleGuardProps {
  children: ReactNode;
  roles?: UserRole[];
  permissions?: Permission[];
  fallback?: ReactNode;
}

export function RoleGuard({
  children,
  roles,
  permissions,
  fallback = null,
}: RoleGuardProps) {
  const { hasRole, hasPermission } = useRbac();

  const roleAllowed = roles ? hasRole(roles) : true;
  const permissionAllowed = permissions
    ? permissions.every((permission) => hasPermission(permission))
    : true;

  if (!roleAllowed || !permissionAllowed) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
