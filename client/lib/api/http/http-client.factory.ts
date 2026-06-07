import axios, { type AxiosInstance } from "axios";
import { env } from "@/config/env";
import { attachAuthInterceptor } from "../interceptors/attach-auth.interceptor";
import { attachRequestIdInterceptor } from "../interceptors/attach-request-id.interceptor";
import { createErrorInterceptor } from "../interceptors/handle-error.interceptor";

export function createPublicHttpClient(): AxiosInstance {
  const client = axios.create({
    baseURL: env.apiUrl,
    timeout: env.requestTimeoutMs,
    headers: { "Content-Type": "application/json" },
  });

  client.interceptors.request.use(attachRequestIdInterceptor);
  client.interceptors.response.use(
    (response) => response,
    (error) => Promise.reject(error), // parsed by callers via parseApiError
  );

  return client;
}

export function createPrivateHttpClient(): AxiosInstance {
  const client = axios.create({
    baseURL: env.apiUrl,
    timeout: env.requestTimeoutMs,
    headers: { "Content-Type": "application/json" },
  });

  client.interceptors.request.use(attachRequestIdInterceptor);
  client.interceptors.request.use((config) => attachAuthInterceptor(config));
  client.interceptors.response.use((response) => response);
  client.interceptors.response.use(
    (response) => response,
    createErrorInterceptor(client),
  );

  return client;
}
