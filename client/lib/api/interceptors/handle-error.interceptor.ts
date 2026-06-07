import type { AxiosError, AxiosInstance } from "axios";
import { routes } from "@/config/routes";
import { refreshAccessToken } from "../auth/token-refresh.service";
import { parseApiError } from "../api-error";
import type { RetryableRequestConfig } from "../types/http.types";
import { isAuthEndpoint } from "../types/http.types";

export function createErrorInterceptor(client: AxiosInstance) {
  return async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest._skipAuthRefresh &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      originalRequest._retry = true;

      const newToken = await refreshAccessToken();

      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return client(originalRequest);
      }

      if (
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith(routes.login)
      ) {
        window.location.href = routes.login;
      }
    }

    return Promise.reject(parseApiError(error));
  };
}
