export interface DashboardStats {
  totalProducts: number;
  totalWarehouses: number;
  totalInventory: number;
  inventoryRecords: number;
  lowStockCount: number;
  lowStockThreshold: number;
}

export interface LowStockProduct {
  id: string;
  quantity: number;
  product: { id: string; name: string; sku: string };
  warehouse: { id: string; name: string };
}

export interface DashboardTransaction {
  id: string;
  type: "IN" | "OUT" | "ADJUSTMENT" | "TRANSFER";
  quantity: number;
  notes: string | null;
  createdAt: string;
  product: { id: string; name: string; sku: string };
  warehouse: { id: string; name: string };
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export interface InventoryGrowthPoint {
  date: string;
  label: string;
  total: number;
  netChange: number;
}

export interface StockMovementPoint {
  date: string;
  label: string;
  stockIn: number;
  stockOut: number;
  transfers: number;
}

export interface WarehouseDistributionPoint {
  warehouseId: string;
  warehouseName: string;
  quantity: number;
}

export interface DashboardData {
  stats: DashboardStats;
  lowStockProducts: LowStockProduct[];
  recentTransactions: DashboardTransaction[];
  charts: {
    inventoryGrowth: InventoryGrowthPoint[];
    stockMovement: StockMovementPoint[];
    warehouseDistribution: WarehouseDistributionPoint[];
  };
}
