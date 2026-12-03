import Link from "next/link";
import { HomeSection } from "./home-section";

interface HeroProps {
  id: string;
  headingId: string;
  className?: string;
}

const TRUST_INDICATORS = [
  "Vetted Tutors",
  "Structured Batches",
  "Flexible Scheduling",
];

function TrustIndicator({ label }: { label: string }) {
  return (
    <li className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4 shrink-0 text-primary"
      >
        <path d="M4 12.5l5 5L20 7.5" />
      </svg>
      <span>{label}</span>
    </li>
  );
}

function HeroIllustration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 560 460"
      className="h-auto w-full max-w-md"
    >
      {/* Soft backdrop */}
      <circle cx="280" cy="225" r="185" fill="var(--hero-bg)" />
      <circle cx="280" cy="225" r="135" fill="var(--hero-bg-accent)" />

      {/* Decorative dots */}
      <g fill="var(--hero-surface-stroke)">
        <circle cx="110" cy="110" r="6" />
        <circle cx="150" cy="90" r="4" />
        <circle cx="430" cy="90" r="5" />
        <circle cx="470" cy="130" r="7" />
        <circle cx="90" cy="200" r="5" />
      </g>

      {/* Floating trust badge */}
      <g>
        <rect
          x="372"
          y="96"
          width="96"
          height="46"
          rx="13"
          fill="var(--hero-surface)"
          stroke="var(--hero-surface-stroke)"
          strokeWidth="2"
        />
        <path
          d="M388 119l10 10 18-20"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Graduation cap with tassel */}
      <g>
        <path d="M150 200 L200 148 L250 200 Z" fill="var(--primary)" />
        <rect
          x="135"
          y="200"
          width="190"
          height="18"
          rx="9"
          fill="var(--hero-primary-deep)"
        />
        <path
          d="M200 218 L200 252"
          stroke="var(--hero-accent)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="200" cy="260" r="8" fill="var(--hero-accent)" />
      </g>

      {/* Open mentorship book */}
      <g>
        <rect
          x="230"
          y="306"
          width="50"
          height="88"
          rx="8"
          fill="var(--hero-surface)"
          stroke="var(--hero-surface-stroke)"
          strokeWidth="3"
        />
        <rect
          x="280"
          y="306"
          width="50"
          height="88"
          rx="8"
          fill="var(--hero-surface)"
          stroke="var(--hero-surface-stroke)"
          strokeWidth="3"
        />
        <line
          x1="230"
          y1="352"
          x2="330"
          y2="352"
          stroke="var(--hero-surface-stroke)"
          strokeWidth="3"
        />
        <rect
          x="242"
          y="328"
          width="26"
          height="6"
          rx="3"
          fill="var(--hero-surface-stroke)"
        />
        <rect
          x="242"
          y="346"
          width="26"
          height="6"
          rx="3"
          fill="var(--hero-surface-stroke)"
        />
        <rect
          x="292"
          y="328"
          width="26"
          height="6"
          rx="3"
          fill="var(--hero-surface-stroke)"
        />
        <rect
          x="292"
          y="346"
          width="26"
          height="6"
          rx="3"
          fill="var(--hero-surface-stroke)"
        />
      </g>
    </svg>
  );
}

/**
 * Hero / Banner section for the Home Page.
 * Reusable across marketing pages while keeping the section id stable.
 */
export function Hero({ id, headingId, className = "" }: HeroProps) {
  return (
    <HomeSection id={id} headingId={headingId} className={className}>
      <div className="relative">
        {/* Decorative background glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-24 right-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-32 left-0 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        </div>

        <div className="relative grid items-center gap-12 lg:grid-cols-2 lg:gap-8">
          <div className="relative z-10 max-w-xl space-y-6 text-center lg:text-left">
            <p className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
              Personalized Mentorship
            </p>

            <h1
              id={headingId}
              className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
            >
              Find Your Ideal Tutor or Mentorship Batch Today
            </h1>

            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              MentorLagbe connects students with qualified tutors for
              personalized mentorship and structured tuition programs — from
              tailored 1-on-1 mentoring to curated learning batches.
            </p>

            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link
                href="/tuitions"
                className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Find a Tutor
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Become a Tutor
              </Link>
            </div>

            <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 lg:justify-start">
              {TRUST_INDICATORS.map((item) => (
                <TrustIndicator key={item} label={item} />
              ))}
            </ul>
          </div>

          <div className="relative z-10 flex justify-center lg:justify-end">
            <HeroIllustration />
          </div>
        </div>
      </div>
    </HomeSection>
  );
}
