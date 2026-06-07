import type { InternalAxiosRequestConfig } from "axios";

export function attachRequestIdInterceptor(
  config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig {
  const requestId = crypto.randomUUID();
  config.headers["X-Request-ID"] = requestId;
  return config;
}
