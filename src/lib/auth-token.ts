import { authClient } from "@/lib/auth-client";

export interface AuthTokenError {
  message: string;
  status?: number;
}

export type AuthTokenResult =
  | { token: string; error: null }
  | { token: null; error: AuthTokenError };


export async function getAuthToken(): Promise<AuthTokenResult> {
  try {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      return {
        token: null,
        error: {
          message:
            (error as { message?: string } | null | undefined)?.message ??
            "Unable to retrieve authentication token.",
          status: (error as { status?: number } | null | undefined)?.status,
        },
      };
    }

    return { token: data.token, error: null };
  } catch {
    return {
      token: null,
      error: { message: "Unable to retrieve authentication token." },
    };
  }
}
