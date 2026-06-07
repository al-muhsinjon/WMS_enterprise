import { api } from "@/lib/api";
import type {
  AuditPayload,
  InventoryFilters,
  StockPayload,
  TransactionFilters,
  TransferPayload,
} from "../types/inventory.types";

export const inventoryApi = {
  list: (filters: InventoryFilters = {}) => api.inventory.list(filters),
  getTransactions: (filters: TransactionFilters = {}) =>
    api.inventory.getTransactions(filters),
  addStock: (payload: StockPayload) => api.inventory.addStock(payload),
  removeStock: (payload: StockPayload) => api.inventory.removeStock(payload),
  transferStock: (payload: TransferPayload) =>
    api.inventory.transferStock(payload),
  auditStock: (payload: AuditPayload) => api.inventory.auditStock(payload),
  exportInventory: (filters: InventoryFilters = {}) =>
    api.inventory.exportInventory(filters),
  exportTransactions: (filters: TransactionFilters = {}) =>
    api.inventory.exportTransactions(filters),
};
