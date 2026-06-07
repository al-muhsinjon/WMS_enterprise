export type TransactionType = "IN" | "OUT" | "ADJUSTMENT" | "TRANSFER";

export interface InventoryItem {
  id: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  minStockLevel: number;
  product: { id: string; name: string; sku: string };
  warehouse: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface InventoryTransaction {
  id: string;
  inventoryId: string;
  productId: string;
  warehouseId: string;
  userId: string;
  type: TransactionType;
  quantity: number;
  notes: string | null;
  product: { id: string; name: string; sku: string };
  warehouse: { id: string; name: string };
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Warehouse {
  id: string;
  name: string;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StockPayload {
  productId: string;
  warehouseId: string;
  quantity: number;
  notes?: string;
}

export interface TransferPayload {
  productId: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  quantity: number;
  notes?: string;
}

export interface AuditPayload {
  productId: string;
  warehouseId: string;
  actualQuantity: number;
  notes?: string;
}

export interface InventoryFilters {
  search?: string;
  warehouseId?: string;
  productId?: string;
  lowStock?: boolean;
  page?: number;
  pageSize?: number;
}

export interface TransactionFilters {
  search?: string;
  warehouseId?: string;
  productId?: string;
  type?: TransactionType | "";
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface InventoryListResponse {
  inventory: InventoryItem[];
  pagination: PaginationMeta;
}

export interface TransactionsListResponse {
  transactions: InventoryTransaction[];
  pagination: PaginationMeta;
}

export interface AuditResponse {
  inventory: InventoryItem;
  transaction: InventoryTransaction;
  previousQuantity: number;
  actualQuantity: number;
  adjustment: number;
}
