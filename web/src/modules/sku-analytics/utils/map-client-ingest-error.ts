import type { ClientIngestApiError } from "@/modules/sku-analytics/api/types";
import type { AxiosError } from "axios";

export interface MappedClientIngestError {
  status?: number;
  code: string;
  message: string;
  stopQueue: boolean;
  rateLimited: boolean;
}

export function isAxiosError(
  error: unknown,
): error is AxiosError<ClientIngestApiError> {
  return Boolean(error && typeof error === "object" && "isAxiosError" in error);
}

export function mapClientIngestError(error: unknown): MappedClientIngestError {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const body = error.response?.data;
    const code = body?.code || "REQUEST_FAILED";
    const message = body?.message || error.message || "Помилка запиту.";
    if (status === 401 || status === 403) {
      return {
        status,
        code: code || "AUTH",
        message,
        stopQueue: true,
        rateLimited: false,
      };
    }
    if (status === 429) {
      return {
        status,
        code: "RATE_LIMITED",
        message,
        stopQueue: false,
        rateLimited: true,
      };
    }
    if (status === 422) {
      return {
        status,
        code: code || "PARSE_FAILED",
        message,
        stopQueue: false,
        rateLimited: false,
      };
    }
    return { status, code, message, stopQueue: false, rateLimited: false };
  }
  if (error instanceof Error) {
    return {
      code: "REQUEST_FAILED",
      message: error.message,
      stopQueue: false,
      rateLimited: false,
    };
  }
  return {
    code: "REQUEST_FAILED",
    message: "Помилка запиту.",
    stopQueue: false,
    rateLimited: false,
  };
}
