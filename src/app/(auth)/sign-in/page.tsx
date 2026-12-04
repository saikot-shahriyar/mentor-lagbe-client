import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your MentorLagbe account to continue.",
};

export default function SignInPage() {
  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to continue to MentorLagbe."
      footerPrompt="Don't have an account?"
      footerLinkLabel="Sign up"
      footerLinkHref="/sign-up"
    >
      <SignInForm />
    </AuthShell>
  );
}
