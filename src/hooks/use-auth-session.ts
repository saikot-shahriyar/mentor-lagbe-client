"use client";

import { useSession } from "@/lib/auth-client";
import type { AuthSession, AuthUser } from "@/lib/auth-client";

export type AuthSessionStatus = "loading" | "authenticated" | "unauthenticated";

export interface UseAuthSessionResult {
  session: AuthSession | null;
  user: AuthUser | null;
  isPending: boolean;
  error: unknown;
  status: AuthSessionStatus;
  refetch: () => void;
}

/**
 * Typed session hook for MentorLagbe.
 * Wraps BetterAuth's reactive `useSession` with app-specific session/user types.
 */
export function useAuthSession(): UseAuthSessionResult {
  const { data, isPending, error, refetch } = useSession();

  const session = (data as AuthSession | null) ?? null;
  const user = session?.user ?? null;

  const status: AuthSessionStatus = isPending
    ? "loading"
    : session
      ? "authenticated"
      : "unauthenticated";

  return {
    session,
    user,
    isPending,
    error,
    status,
    refetch,
  };
}
