import { api } from "@/lib/api";
import { env } from "@/config/env";
import type {
  ProductFilters,
  ProductPayload,
} from "../types/product.types";

export function resolveImageUrl(image: string | null | undefined): string | null {
  if (!image) return null;
  if (image.startsWith("http://") || image.startsWith("https://")) return image;
  return `${env.apiUrl}${image.startsWith("/") ? image : `/${image}`}`;
}

export const productsApi = {
  list: (filters: ProductFilters = {}) => api.products.list(filters),
  getById: (id: string) => api.products.getById(id),
  create: (payload: ProductPayload) => api.products.create(payload),
  update: (id: string, payload: Partial<ProductPayload>) =>
    api.products.update(id, payload),
  remove: (id: string) => api.products.remove(id),
  getQrCode: (id: string) => api.products.getQrCode(id),
  uploadImage: (file: File) => api.upload.uploadProductImage(file),
};
