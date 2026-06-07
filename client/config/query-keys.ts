export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  products: {
    all: ["products"] as const,
    list: (filters: object) => ["products", "list", filters] as const,
    detail: (id: string) => ["products", id] as const,
    qrCode: (id: string) => ["products", id, "qrcode"] as const,
  },
  inventory: {
    all: ["inventory"] as const,
    list: (filters: object) => ["inventory", "list", filters] as const,
    transactions: ["inventory", "transactions"] as const,
    transactionsList: (filters: object) =>
      ["inventory", "transactions", "list", filters] as const,
  },
  warehouses: {
    all: ["warehouses"] as const,
    manage: ["warehouses", "manage"] as const,
  },
  users: {
    all: ["users"] as const,
    roles: ["users", "roles"] as const,
  },
  categories: {
    all: ["categories"] as const,
  },
  dashboard: {
    stats: ["dashboard", "stats"] as const,
  },
} as const;
