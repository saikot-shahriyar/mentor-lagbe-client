"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { apiFetchAuth } from "@/lib/api";
import { useAuthSession } from "@/hooks/use-auth-session";
import { HomeSection, SectionHeader } from "./home-section";

interface PricingPlan {
  id: string;
  plan: string;
  price: number;
  period?: string;
  description: string;
  features: string[];
  ctaLabel: string;
  href: string;
  highlighted?: boolean;
}

const PRICING_PLANS: PricingPlan[] = [
  {
    id: "student-free",
    plan: "Student Free",
    price: 0,
    description: "Start with free access to the platform.",
    features: [
      "Free access to the platform",
      "Browse available tuition listings",
      "Apply for suitable tuitions",
    ],
    ctaLabel: "Get Started Free",
    href: "/sign-up",
  },
  {
    id: "student-pro",
    plan: "Student Pro",
    price: 10,
    period: "/month",
    description: "All Student Free features.",
    features: ["All Student Free features"],
    ctaLabel: "Upgrade to Pro",
    href: "/sign-up",
    highlighted: true,
  },
  {
    id: "tutor-free",
    plan: "Tutor Free",
    price: 0,
    description: "Start with free tutor capabilities.",
    features: [
      "Create up to 2 tuition posts",
      "Manage tuition listings",
      "Manage student applications",
    ],
    ctaLabel: "Get Started Free",
    href: "/sign-up",
  },
  {
    id: "tutor-pro",
    plan: "Tutor Pro",
    price: 15,
    period: "/month",
    description: "All Tutor Free features plus unlimited tuition posts.",
    features: ["All Tutor Free features", "Unlimited tuition posts"],
    ctaLabel: "Upgrade to Pro",
    href: "/sign-up",
    highlighted: true,
  },
];

type CheckoutResponse = {
  sessionId: string;
  url: string;
};

function PricingCard({ plan }: { plan: PricingPlan }) {
  const router = useRouter();
  const { user, status } = useAuthSession();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const isPro = plan.price > 0;
  const isStudentProCard = plan.id === "student-pro";
  const isTutorProCard = plan.id === "tutor-pro";
  const badge = plan.highlighted ? (plan.price === 10 ? "Most Popular" : "Best Value") : undefined;
  const freeCtaClassName =
    "inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  const handleProCheckout = async () => {
    if (status !== "authenticated" || !user) {
      router.push("/sign-in");
      return;
    }

    if (user.role === "admin") {
      toast.error("Admins cannot purchase Pro plans.");
      return;
    }

    if (user.plan === "pro") {
      toast.message("You already have a Pro plan.");
      return;
    }

    // Role must match the card intent for clarity; backend still enforces by role/pricing.
    if (isStudentProCard && user.role !== "student") {
      toast.error("This plan is for students. Use the Tutor Pro plan if you are a tutor.");
      return;
    }
    if (isTutorProCard && user.role !== "tutor") {
      toast.error("This plan is for tutors. Use the Student Pro plan if you are a student.");
      return;
    }

    setIsCheckingOut(true);
    try {
      const data = await apiFetchAuth<CheckoutResponse>("/api/payments/checkout", {
        method: "POST",
      });

      if (!data?.url || typeof data.url !== "string") {
        toast.error("Could not start checkout. Please try again.");
        return;
      }

      window.location.assign(data.url);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to start checkout. Please try again.";
      toast.error(message);
    } finally {
      setIsCheckingOut(false);
    }
  };

  let proButtonLabel = plan.ctaLabel;
  let proButtonDisabled = true;
  let proButtonTitle: string | undefined;

  if (isPro) {
    if (status === "loading") {
      proButtonLabel = "Loading...";
      proButtonDisabled = true;
    } else if (status !== "authenticated" || !user) {
      proButtonLabel = plan.ctaLabel;
      proButtonDisabled = false;
    } else if (user.role === "admin") {
      proButtonLabel = "Not available for admins";
      proButtonDisabled = true;
    } else if (user.plan === "pro") {
      proButtonLabel = "Already Pro";
      proButtonDisabled = true;
    } else if (isStudentProCard && user.role === "student") {
      proButtonLabel = isCheckingOut ? "Redirecting..." : plan.ctaLabel;
      proButtonDisabled = isCheckingOut;
    } else if (isTutorProCard && user.role === "tutor") {
      proButtonLabel = isCheckingOut ? "Redirecting..." : plan.ctaLabel;
      proButtonDisabled = isCheckingOut;
    } else if (isStudentProCard && user.role === "tutor") {
      proButtonLabel = "For students only";
      proButtonDisabled = true;
    } else if (isTutorProCard && user.role === "student") {
      proButtonLabel = "For tutors only";
      proButtonDisabled = true;
    } else {
      proButtonLabel = plan.ctaLabel;
      proButtonDisabled = false;
    }
  }

  return (
    <div
      className={`relative flex h-full flex-col rounded-xl border bg-card p-6 shadow-xs sm:p-8 ${
        plan.highlighted ? "border-primary ring-1 ring-primary/20" : "border-border"
      }`}
    >
      {badge && (
        <span className="absolute -top-3 left-1/2 inline-flex w-fit -translate-x-1/2 items-center rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
          {badge}
        </span>
      )}

      <h3 className="text-xl font-bold">{plan.plan}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>

      <p className="mt-6 text-4xl font-extrabold tracking-tight text-foreground">
        ${plan.price}
        {plan.period && <span className="ml-1 text-sm font-medium text-muted-foreground">{plan.period}</span>}
      </p>

      <ul className="mt-6 flex flex-1 flex-col gap-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {isPro ? (
        <button
          type="button"
          onClick={handleProCheckout}
          disabled={proButtonDisabled}
          title={proButtonTitle}
          className={`inline-flex h-11 items-center justify-center rounded-lg px-6 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
            proButtonDisabled
              ? "cursor-not-allowed bg-primary/10 text-primary/70 opacity-60"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          }`}
        >
          {proButtonLabel}
        </button>
      ) : (
        <Link href={plan.href} className={freeCtaClassName}>
          {plan.ctaLabel}
        </Link>
      )}
    </div>
  );
}

export function PricingSection() {
  return (
    <HomeSection id="pricing" headingId="pricing-heading">
      <SectionHeader
        headingId="pricing-heading"
        eyebrow="Pricing & Plans"
        title="Flexible Plans for Students & Tutors"
        description="Start free or upgrade to Pro for expanded mentorship and posting capabilities."
      />
      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {PRICING_PLANS.map((plan) => (
          <PricingCard key={plan.id} plan={plan} />
        ))}
      </div>
    </HomeSection>
  );
}
