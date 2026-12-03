import type { PaginationMeta } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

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

async function requestApiPayload<T>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  const payload = (await response
    .json()
    .catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !payload?.success) {
    throw new ApiError(
      payload?.message ?? "Something went wrong",
      response.status,
    );
  }

  return payload;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const payload = await requestApiPayload<T>(path, init);
  return payload.data as T;
}

export async function apiFetchPaginated<T>(
  path: string,
  init: RequestInit = {},
): Promise<PaginatedResult<T>> {
  const payload = await requestApiPayload<T>(path, init);
  if (!payload.pagination) {
    throw new ApiError("Pagination metadata missing from server response", 500);
  }
  return {
    data: payload.data as T,
    pagination: payload.pagination,
  };
}
