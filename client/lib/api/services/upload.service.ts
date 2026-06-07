import type { UploadImageResponse } from "@/features/products/types/product.types";
import { BaseService } from "./base.service";

export class UploadService extends BaseService {
  uploadProductImage(file: File) {
    const formData = new FormData();
    formData.append("image", file);
    return this.post<UploadImageResponse>(
      "/api/upload/product-image",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
  }
}
