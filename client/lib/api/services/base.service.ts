import type { AxiosInstance, AxiosRequestConfig } from "axios";

export abstract class BaseService {
  constructor(protected readonly http: AxiosInstance) {}

  protected get<T>(url: string, config?: AxiosRequestConfig) {
    return this.http.get<T>(url, config);
  }

  protected post<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return this.http.post<T>(url, data, config);
  }

  protected put<T>(url: string, data?: unknown, config?: AxiosRequestConfig) {
    return this.http.put<T>(url, data, config);
  }

  protected patch<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ) {
    return this.http.patch<T>(url, data, config);
  }

  protected delete<T>(url: string, config?: AxiosRequestConfig) {
    return this.http.delete<T>(url, config);
  }
}
