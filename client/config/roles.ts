export const USER_ROLES = ["admin", "manager", "user"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrator",
  manager: "Warehouse Manager",
  user: "Warehouse User",
};

export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard:view",
  PRODUCTS_VIEW: "products:view",
  PRODUCTS_MANAGE: "products:manage",
  INVENTORY_VIEW: "inventory:view",
  INVENTORY_MANAGE: "inventory:manage",
  TRANSACTIONS_VIEW: "transactions:view",
  WAREHOUSES_VIEW: "warehouses:view",
  WAREHOUSES_MANAGE: "warehouses:manage",
  USERS_MANAGE: "users:manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: Object.values(PERMISSIONS),
  manager: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.PRODUCTS_MANAGE,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.INVENTORY_MANAGE,
    PERMISSIONS.TRANSACTIONS_VIEW,
    PERMISSIONS.WAREHOUSES_VIEW,
  ],
  user: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PRODUCTS_VIEW,
    PERMISSIONS.INVENTORY_VIEW,
    PERMISSIONS.TRANSACTIONS_VIEW,
  ],
};

export const ROUTE_PERMISSIONS: Record<string, Permission> = {
  "/dashboard": PERMISSIONS.DASHBOARD_VIEW,
  "/dashboard/products": PERMISSIONS.PRODUCTS_VIEW,
  "/dashboard/products/new": PERMISSIONS.PRODUCTS_MANAGE,
  "/dashboard/inventory": PERMISSIONS.INVENTORY_VIEW,
  "/dashboard/inventory/audit": PERMISSIONS.INVENTORY_MANAGE,
  "/dashboard/transactions": PERMISSIONS.TRANSACTIONS_VIEW,
  "/dashboard/warehouses": PERMISSIONS.WAREHOUSES_VIEW,
  "/dashboard/users": PERMISSIONS.USERS_MANAGE,
  "/dashboard/help": PERMISSIONS.DASHBOARD_VIEW,
};
