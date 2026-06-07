import { api } from "@/lib/api";
import type { WarehousePayload } from "@/lib/api/services/warehouses.service";

export const warehousesApi = {
  getAll: (includeInactive = false) => api.warehouses.getAll(includeInactive),
  create: (payload: WarehousePayload) => api.warehouses.create(payload),
  update: (id: string, payload: Partial<WarehousePayload>) =>
    api.warehouses.update(id, payload),
  remove: (id: string) => api.warehouses.remove(id),
};
