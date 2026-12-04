import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

import type { Plan, Role } from "@/types";

const apiBaseURL = process.env.NEXT_PUBLIC_API_URL;

if (!apiBaseURL) {
  console.warn(
    "NEXT_PUBLIC_API_URL is not configured. Add it to your environment file.",
  );
}

/**
 * BetterAuth React client for the MentorLagbe frontend.
 *
 * - Points to the existing backend BetterAuth instance (same origin as API).
 * - Sends cookies/credentials for cross-origin auth requests.
 * - Declares backend additional user fields for TypeScript inference.
 */
export const authClient = createAuthClient({
  baseURL: apiBaseURL ?? "",
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: "string",
          required: false,
          defaultValue: "student",
          input: true,
        },
        plan: {
          type: "string",
          required: false,
          defaultValue: "free",
          input: false,
        },
        phone: {
          type: "string",
          required: false,
          input: true,
        },
        bio: {
          type: "string",
          required: false,
          input: true,
        },
      },
    }),
    jwtClient(),
  ],
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;

type InferredSession = typeof authClient.$Infer.Session;
type InferredUser = InferredSession["user"];

/** BetterAuth session user, narrowed to MentorLagbe's known role/plan unions. */
export type AuthUser = Omit<InferredUser, "role" | "plan"> & {
  role: Role;
  plan: Plan;
  phone?: string | null;
  bio?: string | null;
};

/** BetterAuth session with MentorLagbe user fields. */
export type AuthSession = Omit<InferredSession, "user"> & {
  user: AuthUser;
};
