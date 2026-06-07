export const routes = {
  home: "/",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  dashboard: "/dashboard",
  products: "/dashboard/products",
  productNew: "/dashboard/products/new",
  productDetail: (id: string) => `/dashboard/products/${id}`,
  productEdit: (id: string) => `/dashboard/products/${id}/edit`,
  inventory: "/dashboard/inventory",
  inventoryAudit: "/dashboard/inventory/audit",
  transactions: "/dashboard/transactions",
  warehouses: "/dashboard/warehouses",
  users: "/dashboard/users",
  help: "/dashboard/help",
  unauthorized: "/unauthorized",
} as const;

export const publicRoutes = [
  routes.login,
  routes.register,
  routes.forgotPassword,
  routes.resetPassword,
] as const;

export const authRoutes = [
  routes.login,
  routes.register,
  routes.forgotPassword,
  routes.resetPassword,
] as const;
