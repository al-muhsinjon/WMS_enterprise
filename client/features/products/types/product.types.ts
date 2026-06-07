export interface Category {
  id: string;
  name: string;
  description?: string | null;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  price: number;
  image: string | null;
  categoryId: string;
  category?: Category;
  createdAt: string;
  updatedAt: string;
}

export interface ProductPayload {
  name: string;
  sku: string;
  price: number;
  image?: string | null;
  categoryId: string;
}

export interface ProductFilters {
  search?: string;
  categoryId?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: number;
  pageSize?: number;
}

export interface ProductPagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ProductsListResponse {
  products: Product[];
  pagination: ProductPagination;
}

export interface QrCodeResponse {
  sku: string;
  qrCode: string;
}

export interface UploadImageResponse {
  imageUrl: string;
  filename: string;
  originalName: string;
  size: number;
}
