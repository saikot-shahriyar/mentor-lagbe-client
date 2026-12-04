import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Sign Up",
  description:
    "Create a MentorLagbe account as a student or tutor to start learning or teaching.",
};

export default function SignUpPage() {
  return (
    <AuthShell
      title="Create your account"
      description="Join MentorLagbe as a student or tutor. Your account starts on the Free plan."
      footerPrompt="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkHref="/sign-in"
    >
      <SignUpForm />
    </AuthShell>
  );
}
