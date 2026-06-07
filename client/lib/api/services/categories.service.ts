import type { Category } from "@/features/products/types/product.types";
import { BaseService } from "./base.service";

export class CategoriesService extends BaseService {
  getAll() {
    return this.get<{ categories: Category[] }>("/api/categories");
  }
}
