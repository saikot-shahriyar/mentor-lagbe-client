"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Clock3, AlertCircle } from "lucide-react";
import { Suspense } from "react";

import { useAuthSession } from "@/hooks/use-auth-session";
import { Skeleton } from "@/components/ui/skeleton";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { user, status } = useAuthSession();

  if (status === "loading") {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
          <Skeleton className="mt-8 h-11 w-40" />
        </div>
      </div>
    );
  }

  if (!sessionId || sessionId.trim() === "") {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Missing session information
              </h1>
              <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                We couldn’t find a checkout session reference in this page URL. If you just completed
                payment in Stripe, your subscription will be updated by our server once the payment
                is confirmed.
              </p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Go to Home
            </Link>
            <Link
              href="/#pricing"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const dashboardHref =
    user?.role === "tutor"
      ? "/dashboard/tutor"
      : user?.role === "admin"
        ? "/dashboard/admin"
        : "/dashboard/student";

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Clock3 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Checkout completed — confirmation pending
            </h1>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              You completed checkout with Stripe. We have not yet confirmed a successful payment from
              Stripe&apos;s servers. Our server is waiting for Stripe webhook confirmation before
              activating your Pro subscription. This can take a few moments.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              If your plan does not update shortly, refresh this page later or check your dashboard.
              Do not submit another payment for the same plan until the current one is processed.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {status === "authenticated" && user ? (
            <Link
              href={dashboardHref}
              className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link
              href="/sign-in"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Sign in to check dashboard
            </Link>
          )}
          <Link
            href="/#pricing"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Back to Pricing
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="mt-4 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-5/6" />
          </div>
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
