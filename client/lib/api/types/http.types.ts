import type { AxiosRequestConfig, InternalAxiosRequestConfig } from "axios";

export interface ApiResponse<T> {
  data: T;
  status: number;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _skipAuthRefresh?: boolean;
}

export type RequestConfig = AxiosRequestConfig & {
  _skipAuthRefresh?: boolean;
};

export const AUTH_ENDPOINTS = {
  login: "/api/auth/login",
  register: "/api/auth/register",
  refresh: "/api/auth/refresh",
  forgotPassword: "/api/auth/forgot-password",
  resetPassword: "/api/auth/reset-password",
} as const;

export function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  return Object.values(AUTH_ENDPOINTS).some((endpoint) => url.includes(endpoint));
}
