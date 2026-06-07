import type { Warehouse } from "@/features/inventory/types/inventory.types";
import { BaseService } from "./base.service";

export interface WarehousePayload {
  name: string;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  isActive?: boolean;
}

export class WarehousesService extends BaseService {
  getAll(includeInactive = false) {
    return this.get<{ warehouses: Warehouse[] }>("/api/warehouses", {
      params: includeInactive ? { includeInactive: true } : undefined,
    });
  }

  create(payload: WarehousePayload) {
    return this.post<{ warehouse: Warehouse }>("/api/warehouses", payload);
  }

  update(id: string, payload: Partial<WarehousePayload>) {
    return this.put<{ warehouse: Warehouse }>(`/api/warehouses/${id}`, payload);
  }

  remove(id: string) {
    return this.delete(`/api/warehouses/${id}`);
  }
}
