import Link from "next/link";
import type { ReactNode } from "react";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
  footerPrompt: string;
  footerLinkLabel: string;
  footerLinkHref: string;
}

export function AuthShell({
  title,
  description,
  children,
  footerPrompt,
  footerLinkLabel,
  footerLinkHref,
}: AuthShellProps) {
  return (
    <main className="relative overflow-hidden bg-[linear-gradient(180deg,var(--hero-bg)_0%,var(--background)_100%)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute -top-24 right-[-6rem] h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute left-[-4rem] top-1/3 h-64 w-64 rounded-full bg-[var(--hero-bg-accent)]/70 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-7xl items-center justify-center px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c3 3 9 3 12 0v-5" />
                </svg>
              </span>
              <span className="text-xl font-bold tracking-tight text-foreground">
                Mentor<span className="text-primary">Lagbe</span>
              </span>
            </Link>
          </div>

          <div className="rounded-2xl border border-border bg-card/95 p-6 shadow-sm backdrop-blur-sm sm:p-8">
            <div className="mb-6">
              <p className="text-sm font-medium text-primary">MentorLagbe</p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>

            {children}

            <p className="mt-6 text-center text-sm text-muted-foreground">
              {footerPrompt}{" "}
              <Link
                href={footerLinkHref}
                className="font-semibold text-primary underline-offset-4 transition-colors hover:text-primary/80 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {footerLinkLabel}
              </Link>
            </p>
          </div>

          <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
            By continuing, you agree to use MentorLagbe responsibly. Your
            account plan starts as Free.
          </p>
        </div>
      </div>
    </main>
  );
}
