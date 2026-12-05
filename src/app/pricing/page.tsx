"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CheckCircle2, Shield, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { ApiError, apiFetchAuth } from "@/lib/api";
import { useAuthSession } from "@/hooks/use-auth-session";

type PlanAudience = "student" | "tutor";
type PaidPlanId = "student-pro" | "tutor-pro";

interface PlanCardData {
  id: "student-free" | PaidPlanId | "tutor-free";
  audience: PlanAudience;
  name: string;
  price: number;
  priceLabel: string;
  description: string;
  features: string[];
  ctaLabel: string;
  highlighted?: boolean;
  badge?: string;
}

interface CheckoutResponse {
  sessionId: string;
  url: string;
}

const STUDENT_PLANS: PlanCardData[] = [
  {
    id: "student-free",
    audience: "student",
    name: "Free Student",
    price: 0,
    priceLabel: "$0",
    description: "For students getting started with tuition discovery.",
    features: [
      "Free subscription",
      "Bookmark up to 5 tuition listings",
    ],
    ctaLabel: "Get Started Free",
  },
  {
    id: "student-pro",
    audience: "student",
    name: "Pro Student",
    price: 10,
    priceLabel: "$10",
    description: "For students who want more flexibility while applying and saving tuitions.",
    features: [
      "Everything in Free Student",
      "Unlimited tuition bookmarks",
      "Priority booking",
    ],
    ctaLabel: "Upgrade to Student Pro",
    highlighted: true,
    badge: "Most Popular",
  },
];

const TUTOR_PLANS: PlanCardData[] = [
  {
    id: "tutor-free",
    audience: "tutor",
    name: "Free Tutor",
    price: 0,
    priceLabel: "$0",
    description: "For tutors starting out on MentorLagbe.",
    features: [
      "Free subscription",
      "Create up to 2 tuition posts",
    ],
    ctaLabel: "Get Started Free",
  },
  {
    id: "tutor-pro",
    audience: "tutor",
    name: "Pro Tutor",
    price: 15,
    priceLabel: "$15",
    description: "For tutors who want to publish more listings and stand out.",
    features: [
      "Everything in Free Tutor",
      "Unlimited tuition posts",
      "Verified badge",
    ],
    ctaLabel: "Upgrade to Tutor Pro",
    highlighted: true,
    badge: "Best Value",
  },
];

const FAQS = [
  {
    question: "Who can buy a Pro plan?",
    answer:
      "Students can subscribe to Student Pro and tutors can subscribe to Tutor Pro. Admin accounts are not subscription customers.",
  },
  {
    question: "How are payments handled?",
    answer:
      "Checkout is handled securely through Stripe. The backend determines the correct plan and price based on your authenticated account role.",
  },
  {
    question: "Can I start on the free plan?",
    answer:
      "Yes. Both students and tutors can use MentorLagbe on a free plan and upgrade when they need the Pro limits.",
  },
];

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError || error instanceof Error) return error.message || fallback;
  return fallback;
}

function PlanCard({
  plan,
  isCurrentAudience,
  isCurrentPlan,
  isLoggedIn,
  isAdmin,
  isLoadingSession,
  isCheckoutLoading,
  onCheckout,
}: {
  plan: PlanCardData;
  isCurrentAudience: boolean;
  isCurrentPlan: boolean;
  isLoggedIn: boolean;
  isAdmin: boolean;
  isLoadingSession: boolean;
  isCheckoutLoading: boolean;
  onCheckout: (planId: PaidPlanId) => Promise<void>;
}) {
  const isPro = plan.price > 0;

  let ctaLabel = plan.ctaLabel;
  let ctaDisabled = false;
  let ctaHref: string | null = null;
  let ctaNote: string | null = null;

  if (!isPro) {
    if (!isLoggedIn) {
      ctaLabel = "Get Started Free";
      ctaHref = "/sign-up";
    } else if (isCurrentAudience && !isCurrentPlan) {
      ctaLabel = "Current Free Plan";
      ctaDisabled = true;
    } else if (isCurrentAudience && isCurrentPlan) {
      ctaLabel = "Free Plan";
      ctaDisabled = true;
    } else {
      ctaLabel = plan.audience === "student" ? "For Students" : "For Tutors";
      ctaDisabled = true;
    }
  } else {
    if (isLoadingSession) {
      ctaLabel = "Loading...";
      ctaDisabled = true;
    } else if (!isLoggedIn) {
      ctaLabel = plan.ctaLabel;
      ctaHref = "/sign-in";
      ctaNote = "Sign in to continue to secure checkout.";
    } else if (isAdmin) {
      ctaLabel = "Not available for admins";
      ctaDisabled = true;
    } else if (isCurrentPlan && isCurrentAudience) {
      ctaLabel = "Already Subscribed";
      ctaDisabled = true;
    } else if (!isCurrentAudience) {
      ctaLabel = plan.audience === "student" ? "For students only" : "For tutors only";
      ctaDisabled = true;
    } else if (isCheckoutLoading) {
      ctaLabel = "Redirecting to checkout...";
      ctaDisabled = true;
    } else {
      ctaLabel = plan.ctaLabel;
      ctaDisabled = false;
    }
  }

  return (
    <div
      className={`relative flex h-full flex-col rounded-2xl border bg-card p-6 shadow-xs sm:p-7 ${
        plan.highlighted ? "border-primary ring-1 ring-primary/20" : "border-border"
      } ${isCurrentAudience ? "" : "opacity-[0.96]"}`}
    >
      {plan.badge && (
        <span className="absolute -top-3 left-6 inline-flex rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
          {plan.badge}
        </span>
      )}

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-primary">{plan.audience === "student" ? "Student Plan" : "Tutor Plan"}</p>
          <h3 className="mt-1 text-2xl font-bold tracking-tight text-foreground">{plan.name}</h3>
        </div>
        {isCurrentAudience && isLoggedIn && !isAdmin && (
          <span className="inline-flex rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
            Your role
          </span>
        )}
      </div>

      <p className="mt-3 text-sm leading-6 text-muted-foreground">{plan.description}</p>

      <div className="mt-6 flex items-end gap-1">
        <span className="text-4xl font-extrabold tracking-tight text-foreground">{plan.priceLabel}</span>
        <span className="pb-1 text-sm text-muted-foreground">{isPro ? "/month" : "/free"}</span>
      </div>

      <ul className="mt-6 flex flex-1 flex-col gap-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-foreground/90">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <div className="mt-7">
        {ctaHref ? (
          <Link
            href={ctaHref}
            className={`inline-flex h-11 w-full items-center justify-center rounded-lg px-5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
              isPro
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "border border-border bg-background text-foreground hover:bg-muted"
            }`}
          >
            {ctaLabel}
          </Link>
        ) : (
          <button
            type="button"
            disabled={ctaDisabled}
            onClick={() => {
              if (plan.id === "student-pro" || plan.id === "tutor-pro") {
                void onCheckout(plan.id);
              }
            }}
            className={`inline-flex h-11 w-full items-center justify-center rounded-lg px-5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
              isPro
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "border border-border bg-background text-foreground hover:bg-muted"
            }`}
          >
            {ctaLabel}
          </button>
        )}
        {ctaNote && <p className="mt-2 text-center text-xs text-muted-foreground">{ctaNote}</p>}
      </div>
    </div>
  );
}

export default function PricingPage() {
  const router = useRouter();
  const { user, status } = useAuthSession();
  const [checkoutPlanId, setCheckoutPlanId] = useState<PaidPlanId | null>(null);

  const isLoggedIn = status === "authenticated" && !!user;
  const isAdmin = isLoggedIn && user.role === "admin";
  const currentRole = isLoggedIn ? user.role : null;
  const currentPlan = isLoggedIn ? user.plan : null;

  const roleLabel = useMemo(() => {
    if (!isLoggedIn || !user) return null;
    if (user.role === "student") return "Student";
    if (user.role === "tutor") return "Tutor";
    return "Admin";
  }, [isLoggedIn, user]);

  const handleCheckout = async (planId: PaidPlanId) => {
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
    if (planId === "student-pro" && user.role !== "student") {
      toast.error("This plan is for students. Use the Tutor Pro plan if you are a tutor.");
      return;
    }
    if (planId === "tutor-pro" && user.role !== "tutor") {
      toast.error("This plan is for tutors. Use the Student Pro plan if you are a student.");
      return;
    }

    setCheckoutPlanId(planId);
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
      toast.error(getErrorMessage(error, "Failed to start checkout. Please try again."));
    } finally {
      setCheckoutPlanId(null);
    }
  };

  const showStudentFirst = currentRole !== "tutor";

  const studentSection = (
    <section aria-labelledby="student-plans-heading" className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">For Students</p>
          <h2 id="student-plans-heading" className="mt-1 text-2xl font-bold tracking-tight text-foreground">Student Plans</h2>
          <p className="mt-2 text-sm text-muted-foreground">Choose a plan for browsing and saving tuition opportunities.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {STUDENT_PLANS.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            isCurrentAudience={currentRole === "student"}
            isCurrentPlan={currentRole === "student" && ((plan.id === "student-pro" && currentPlan === "pro") || (plan.id === "student-free" && currentPlan !== "pro"))}
            isLoggedIn={isLoggedIn}
            isAdmin={isAdmin}
            isLoadingSession={status === "loading"}
            isCheckoutLoading={checkoutPlanId === plan.id}
            onCheckout={handleCheckout}
          />
        ))}
      </div>
    </section>
  );

  const tutorSection = (
    <section aria-labelledby="tutor-plans-heading" className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-primary">For Tutors</p>
        <h2 id="tutor-plans-heading" className="mt-1 text-2xl font-bold tracking-tight text-foreground">Tutor Plans</h2>
        <p className="mt-2 text-sm text-muted-foreground">Choose a plan for posting and managing tuition listings.</p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {TUTOR_PLANS.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            isCurrentAudience={currentRole === "tutor"}
            isCurrentPlan={currentRole === "tutor" && ((plan.id === "tutor-pro" && currentPlan === "pro") || (plan.id === "tutor-free" && currentPlan !== "pro"))}
            isLoggedIn={isLoggedIn}
            isAdmin={isAdmin}
            isLoadingSession={status === "loading"}
            isCheckoutLoading={checkoutPlanId === plan.id}
            onCheckout={handleCheckout}
          />
        ))}
      </div>
    </section>
  );

  return (
    <main className="flex-1">
      <section className="border-b border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">Pricing &amp; Pro Plans</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Simple plans for students and tutors
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            Start free and upgrade when you need more. Tutor Pro unlocks unlimited tuition posts, and Student Pro unlocks unlimited bookmarks and priority booking.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {status === "loading" ? (
              <span className="inline-flex rounded-full border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground">Checking your account...</span>
            ) : isLoggedIn ? (
              <>
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Signed in as {roleLabel}
                </span>
                <span className="inline-flex rounded-full border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground">
                  Current plan: <span className="ml-1 font-semibold text-foreground">{currentPlan === "pro" ? "Pro" : "Free"}</span>
                </span>
                {isAdmin && (
                  <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
                    Admin accounts do not need subscription plans.
                  </span>
                )}
              </>
            ) : (
              <span className="inline-flex rounded-full border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground">
                Browse both plans below. You&apos;ll be asked to sign in before checkout.
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="space-y-12">
          {showStudentFirst ? <>{studentSection}{tutorSection}</> : <>{tutorSection}{studentSection}</>}
        </div>
      </section>

      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-primary">Plan comparison</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">Free vs Pro at a glance</h2>
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
              <h3 className="text-lg font-semibold text-foreground">Students</h3>
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-2 pr-4 font-medium">Feature</th>
                      <th className="py-2 pr-4 font-medium">Free</th>
                      <th className="py-2 font-medium">Pro ($10)</th>
                    </tr>
                  </thead>
                  <tbody className="text-foreground">
                    <tr className="border-b border-border/70"><td className="py-3 pr-4">Subscription</td><td className="py-3 pr-4">Free</td><td className="py-3">$10/month</td></tr>
                    <tr className="border-b border-border/70"><td className="py-3 pr-4">Tuition bookmarks</td><td className="py-3 pr-4">Up to 5</td><td className="py-3">Unlimited</td></tr>
                    <tr><td className="py-3 pr-4">Priority booking</td><td className="py-3 pr-4 text-muted-foreground">Not included</td><td className="py-3">Included</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
              <h3 className="text-lg font-semibold text-foreground">Tutors</h3>
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-2 pr-4 font-medium">Feature</th>
                      <th className="py-2 pr-4 font-medium">Free</th>
                      <th className="py-2 font-medium">Pro ($15)</th>
                    </tr>
                  </thead>
                  <tbody className="text-foreground">
                    <tr className="border-b border-border/70"><td className="py-3 pr-4">Subscription</td><td className="py-3 pr-4">Free</td><td className="py-3">$15/month</td></tr>
                    <tr className="border-b border-border/70"><td className="py-3 pr-4">Tuition posts</td><td className="py-3 pr-4">Up to 2</td><td className="py-3">Unlimited</td></tr>
                    <tr><td className="py-3 pr-4">Verified badge</td><td className="py-3 pr-4 text-muted-foreground">Not included</td><td className="py-3">Included</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
            <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Plan pricing and eligibility are validated by the backend during checkout.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-primary">FAQ</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">Common questions</h2>
        </div>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {FAQS.map((faq) => (
            <div key={faq.question} className="rounded-2xl border border-border bg-card p-6 shadow-xs">
              <h3 className="text-base font-semibold text-foreground">{faq.question}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
