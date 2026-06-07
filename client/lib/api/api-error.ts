import type { AxiosError } from "axios";
import type { ApiErrorBody } from "@/types/api.types";

export class ApiError extends Error {
  readonly status: number;
  readonly body?: ApiErrorBody;

  constructor(message: string, status: number, body?: ApiErrorBody) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

function extractFieldErrors(
  errors?: Record<string, string[]>,
): string | undefined {
  if (!errors) return undefined;
  const messages = Object.values(errors).flat();
  return messages.length > 0 ? messages.join(". ") : undefined;
}

export function parseApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  const axiosError = error as AxiosError<ApiErrorBody>;
  const status = axiosError.response?.status ?? 500;
  const body = axiosError.response?.data;
  const fieldErrors = extractFieldErrors(body?.errors);
  const message =
    body?.message ??
    fieldErrors ??
    axiosError.message ??
    "An unexpected error occurred. Please try again.";

  return new ApiError(message, status, body);
}

export function isNetworkError(error: unknown): boolean {
  const axiosError = error as AxiosError;
  return !axiosError.response && axiosError.code === "ERR_NETWORK";
}

export function isForbiddenError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 403;
}

export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}
