import { api } from "./services/api.service";

/**
 * Authenticated HTTP client — use for protected API calls.
 * @deprecated Prefer `api.<domain>` services from `@/lib/api`
 */
export const apiClient = api.privateHttp;

/**
 * Public HTTP client — use for unauthenticated endpoints.
 */
export const publicApiClient = api.publicHttp;
