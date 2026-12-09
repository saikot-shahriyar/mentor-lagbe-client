"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock3, RefreshCw } from "lucide-react";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";

import { ApiError, apiFetchAuth } from "@/lib/api";
import { useAuthSession } from "@/hooks/use-auth-session";
import { Skeleton } from "@/components/ui/skeleton";

type VerifyResponse = {
  sessionId: string;
  sessionStatus: string | null;
  paymentStatus: string | null;
  subscriptionId: string | null;
  subscriptionStatus: string | null;
  plan: "free" | "pro";
  confirmed: boolean;
};

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { user, status, refetch } = useAuthSession();
  const [verifyState, setVerifyState] = useState<"idle" | "loading" | "confirmed" | "pending" | "error">("idle");
  const [verifyMessage, setVerifyMessage] = useState<string>("");
  const [attempt, setAttempt] = useState(0);
  // After Stripe redirect the session can appear unavailable briefly (e.g. transient
  // get-session failure). Retry once before showing the unauthenticated prompt.
  const sessionRecoveryAttempted = useRef(false);
  const [sessionCheckDone, setSessionCheckDone] = useState(!sessionId);

  useEffect(() => {
    if (!sessionId) return;
    if (status === "loading") return;
    if (status === "authenticated") {
      setSessionCheckDone(true);
      return;
    }
    // status === "unauthenticated"
    if (sessionRecoveryAttempted.current) {
      setSessionCheckDone(true);
      return;
    }
    sessionRecoveryAttempted.current = true;
    let cancelled = false;
    void (async () => {
      try {
        await refetch();
      } finally {
        if (!cancelled) setSessionCheckDone(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status, sessionId, refetch]);

  const isCheckingSession = !!sessionId && (!sessionCheckDone || status === "loading");

  const canVerify = useMemo(
    () => status === "authenticated" && !!user && !!sessionId && sessionId.trim().length > 0,
    [status, user, sessionId],
  );

  useEffect(() => {
    // Don't attempt verification until we've given session recovery a chance.
    if (!sessionCheckDone) return;
    if (!canVerify || !sessionId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const run = async (tryIndex: number) => {
      if (cancelled) return;
      setVerifyState("loading");
      try {
        const data = await apiFetchAuth<VerifyResponse>("/api/payments/verify-session", {
          method: "POST",
          body: { sessionId },
        });
        if (cancelled) return;
        if (data?.confirmed) {
          setVerifyState("confirmed");
          setVerifyMessage("Payment confirmed. Your Pro subscription is active.");
          // Refresh BetterAuth session so UI picks up any session-side changes.
          void refetch();
          return;
        }
        setVerifyState("pending");
        setVerifyMessage("Checkout completed. Waiting for Stripe confirmation to finalize your subscription.");
        // Poll a few times (webhook can be slightly delayed).
        if (tryIndex < 6) {
          timer = setTimeout(() => void run(tryIndex + 1), 3000);
        }
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof ApiError ? err.message : "Could not verify payment status right now.";
        // If the JWT is missing/expired but the cookie session may still exist, retry once.
        if (err instanceof ApiError && err.status === 401 && tryIndex === 0) {
          try {
            await refetch();
          } catch {
            // ignore
          }
          if (cancelled) return;
          // If session recovered, the effect will re-run (canVerify/status changes).
          // If not, the UI will show the sign-in prompt based on session state.
          setVerifyState("idle");
          setVerifyMessage("");
          return;
        }
        setVerifyState("error");
        setVerifyMessage(msg);
      }
    };

    void run(0);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [canVerify, sessionId, attempt, refetch, sessionCheckDone]);

  if (isCheckingSession) {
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

  const isConfirmed = verifyState === "confirmed";
  const isPending = verifyState === "pending" || verifyState === "loading" || (canVerify && verifyState === "idle");
  const isError = verifyState === "error";

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex items-start gap-3">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            isConfirmed ? "bg-emerald-500/10 text-emerald-600" : isError ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
          }`}>
            {isConfirmed ? <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> : isError ? <AlertCircle className="h-5 w-5" aria-hidden="true" /> : <Clock3 className="h-5 w-5" aria-hidden="true" />}
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {isConfirmed
                ? "Payment confirmed"
                : isError
                  ? "Could not confirm payment yet"
                  : "Checkout completed — confirmation pending"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              {status === "unauthenticated"
                ? "You completed checkout with Stripe. Sign in to verify your subscription status securely."
                : isConfirmed
                  ? verifyMessage || "Your Stripe payment was confirmed and your Pro subscription is active."
                  : isError
                    ? verifyMessage || "We could not verify the payment status right now."
                    : verifyMessage || "You completed checkout with Stripe. We’re confirming your payment with Stripe and waiting for server confirmation before activating Pro."}
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              {isConfirmed
                ? "If your dashboard still shows the old plan, refresh once to pick up your updated session."
                : "If confirmation takes longer than expected, refresh this page in a moment. Do not submit another payment for the same plan until the current one is processed."}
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
          {status === "authenticated" && !isConfirmed && (
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <RefreshCw className={`h-4 w-4 ${verifyState === "loading" ? "animate-spin" : ""}`} aria-hidden="true" />
              Check again
            </button>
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
