export interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export type RequestStatus = "idle" | "loading" | "success" | "error";
