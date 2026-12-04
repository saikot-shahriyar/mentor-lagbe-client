import { getAuthToken } from "@/lib/auth-token";
import type { PaginationMeta } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
  pagination?: PaginationMeta;
};

export interface PaginatedResult<T> {
  data: T;
  pagination: PaginationMeta;
}

export interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  body?: BodyInit | object | null;
  token?: string | null;
}

function resolveApiUrl(path: string): string {
  if (!API_BASE_URL) {
    throw new ApiError(
      "NEXT_PUBLIC_API_URL is not configured. Add it to your environment file.",
      500,
    );
  }

  if (/^https?:\/\//.test(path)) {
    return path;
  }

  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function isBodyInit(value: unknown): value is BodyInit {
  return (
    typeof value === "string" ||
    value instanceof FormData ||
    value instanceof URLSearchParams ||
    value instanceof Blob ||
    value instanceof ArrayBuffer ||
    ArrayBuffer.isView(value)
  );
}

async function requestApiPayload<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<ApiResponse<T>> {
  const { body, token, headers, ...init } = options;
  const resolvedHeaders = new Headers(headers);

  if (token) {
    resolvedHeaders.set("Authorization", `Bearer ${token}`);
  }

  let resolvedBody: BodyInit | undefined;
  if (body !== undefined && body !== null) {
    if (isBodyInit(body)) {
      resolvedBody = body;
    } else if (typeof body === "object") {
      resolvedBody = JSON.stringify(body);
      if (!resolvedHeaders.has("Content-Type")) {
        resolvedHeaders.set("Content-Type", "application/json");
      }
    } else {
      throw new ApiError("Unsupported request body type.", 400);
    }
  }

  if (
    resolvedBody &&
    !(resolvedBody instanceof FormData) &&
    !resolvedHeaders.has("Content-Type")
  ) {
    resolvedHeaders.set("Content-Type", "application/json");
  }

  const response = await fetch(resolveApiUrl(path), {
    ...init,
    headers: resolvedHeaders,
    body: resolvedBody,
  });

  const payload = (await response
    .json()
    .catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.message ?? `Request failed with status ${response.status}.`,
      response.status,
    );
  }

  return payload;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const payload = await requestApiPayload<T>(path, options);
  return payload.data as T;
}

export async function apiFetchPaginated<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<PaginatedResult<T>> {
  const payload = await requestApiPayload<T>(path, options);
  if (!payload.pagination) {
    throw new ApiError("Pagination metadata missing from server response.", 500);
  }
  return {
    data: payload.data as T,
    pagination: payload.pagination,
  };
}

async function getRequiredAuthToken(): Promise<string> {
  const result = await getAuthToken();
  if (result.error || !result.token) {
    throw new ApiError(
      result.error?.message ?? "Unable to retrieve authentication token.",
      result.error?.status ?? 401,
    );
  }
  return result.token;
}

/**
 * Authenticated JSON API request.
 * Retrieves a BetterAuth JWT on demand and sends it as `Authorization: Bearer <token>`.
 */
export async function apiFetchAuth<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const token = options.token ?? (await getRequiredAuthToken());
  return apiFetch<T>(path, { ...options, token });
}

/**
 * Authenticated paginated JSON API request.
 */
export async function apiFetchPaginatedAuth<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<PaginatedResult<T>> {
  const token = options.token ?? (await getRequiredAuthToken());
  return apiFetchPaginated<T>(path, { ...options, token });
}
