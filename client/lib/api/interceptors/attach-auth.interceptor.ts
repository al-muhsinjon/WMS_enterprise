import type { InternalAxiosRequestConfig } from "axios";
import {
  getAccessToken,
  isTokenExpiringSoon,
} from "@/lib/auth/token";
import { refreshAccessToken } from "../auth/token-refresh.service";
import type { RetryableRequestConfig } from "../types/http.types";
import { isAuthEndpoint } from "../types/http.types";

export async function attachAuthInterceptor(
  config: InternalAxiosRequestConfig,
): Promise<InternalAxiosRequestConfig> {
  const retryableConfig = config as RetryableRequestConfig;

  if (retryableConfig._skipAuthRefresh || isAuthEndpoint(config.url)) {
    return config;
  }

  let token = getAccessToken();

  if (isTokenExpiringSoon(token)) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      token = refreshed;
    }
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
}
