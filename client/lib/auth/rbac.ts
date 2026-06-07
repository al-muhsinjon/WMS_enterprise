import {
  PERMISSIONS,
  ROLE_PERMISSIONS,
  ROUTE_PERMISSIONS,
  USER_ROLES,
  type Permission,
  type UserRole,
} from "@/config/roles";

export function normalizeRole(roleName: string | undefined | null): UserRole {
  const normalized = roleName?.toLowerCase() as UserRole | undefined;
  if (normalized && USER_ROLES.includes(normalized)) {
    return normalized;
  }
  return "user";
}

export function getRolePermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role];
}

export function hasPermission(
  role: UserRole,
  permission: Permission,
): boolean {
  return getRolePermissions(role).includes(permission);
}

export function hasAnyPermission(
  role: UserRole,
  permissions: Permission[],
): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

export function hasRole(
  userRole: UserRole,
  allowedRoles: UserRole[],
): boolean {
  return allowedRoles.includes(userRole);
}

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (
    pathname === "/dashboard/products/new" ||
    /^\/dashboard\/products\/[^/]+\/edit$/.test(pathname)
  ) {
    return hasPermission(role, PERMISSIONS.PRODUCTS_MANAGE);
  }

  if (pathname === "/dashboard/inventory/audit") {
    return hasPermission(role, PERMISSIONS.INVENTORY_MANAGE);
  }

  const matchedRoute = Object.keys(ROUTE_PERMISSIONS)
    .sort((a, b) => b.length - a.length)
    .find(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    );

  if (!matchedRoute) {
    return true;
  }

  const requiredPermission = ROUTE_PERMISSIONS[matchedRoute];
  return hasPermission(role, requiredPermission);
}
