import type {
  AuditPayload,
  AuditResponse,
  InventoryFilters,
  InventoryListResponse,
  StockPayload,
  TransactionFilters,
  TransactionsListResponse,
  TransferPayload,
} from "@/features/inventory/types/inventory.types";
import { BaseService } from "./base.service";

const BASE = "/api/inventory";

export class InventoryService extends BaseService {
  list(filters: InventoryFilters = {}) {
    return this.get<InventoryListResponse>(BASE, { params: filters });
  }

  getTransactions(filters: TransactionFilters = {}) {
    return this.get<TransactionsListResponse>(`${BASE}/transactions`, {
      params: filters,
    });
  }

  addStock(payload: StockPayload) {
    return this.post(`${BASE}/add`, payload);
  }

  removeStock(payload: StockPayload) {
    return this.post(`${BASE}/remove`, payload);
  }

  transferStock(payload: TransferPayload) {
    return this.post(`${BASE}/transfer`, payload);
  }

  auditStock(payload: AuditPayload) {
    return this.post<AuditResponse>(`${BASE}/audit`, payload);
  }

  exportInventory(filters: InventoryFilters = {}) {
    return this.get(`${BASE}/export`, {
      params: filters,
      responseType: "blob",
    });
  }

  exportTransactions(filters: TransactionFilters = {}) {
    return this.get(`${BASE}/transactions/export`, {
      params: filters,
      responseType: "blob",
    });
  }
}
