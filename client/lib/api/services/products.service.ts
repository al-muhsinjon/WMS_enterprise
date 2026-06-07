import type {
  Product,
  ProductFilters,
  ProductPayload,
  ProductsListResponse,
  QrCodeResponse,
} from "@/features/products/types/product.types";
import { BaseService } from "./base.service";

const BASE = "/api/products";

export class ProductsService extends BaseService {
  list(filters: ProductFilters = {}) {
    return this.get<ProductsListResponse>(BASE, { params: filters });
  }

  getById(id: string) {
    return this.get<{ product: Product }>(`${BASE}/${id}`);
  }

  create(payload: ProductPayload) {
    return this.post<{ product: Product }>(BASE, payload);
  }

  update(id: string, payload: Partial<ProductPayload>) {
    return this.put<{ product: Product }>(`${BASE}/${id}`, payload);
  }

  remove(id: string) {
    return this.delete(`${BASE}/${id}`);
  }

  getQrCode(id: string) {
    return this.get<QrCodeResponse>(`${BASE}/${id}/qrcode`, {
      params: { format: "json" },
    });
  }
}
