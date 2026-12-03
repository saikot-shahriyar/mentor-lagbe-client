import Link from "next/link";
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

function PricingCard({ plan }: { plan: PricingPlan }) {
  const isPro = plan.price > 0;
  const badge = plan.highlighted ? (plan.price === 10 ? "Most Popular" : "Best Value") : undefined;
  const freeCtaClassName =
    "inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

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
          disabled
          className="inline-flex h-11 items-center justify-center rounded-lg bg-primary/10 px-6 text-sm font-semibold text-primary/70 opacity-60 cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Coming Soon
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
