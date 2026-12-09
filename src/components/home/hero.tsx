import Image from "next/image";
import Link from "next/link";
import { BookOpen, Sparkles, Users } from "lucide-react";
import { HomeSection } from "./home-section";
import styles from "./hero.module.css";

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
    <li className="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm">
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

/**
 * Hero / Banner section for the Home Page.
 * Reusable across marketing pages while keeping the section id stable.
 */
export function Hero({ id, headingId, className = "" }: HeroProps) {
  return (
    <HomeSection id={id} headingId={headingId} className={className}>
      <div className="relative overflow-visible">
        {/* Decorative background glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-0 overflow-hidden"
        >
          <div className="absolute -top-24 right-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-32 left-0 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute top-1/3 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-primary/5 blur-2xl" />
        </div>

        <div className="relative grid items-center gap-12 lg:grid-cols-2 lg:gap-10 xl:gap-16">
          <div className="relative z-10 mx-auto max-w-xl space-y-6 text-center lg:mx-0 lg:text-left">
            <p
              className={`${styles.eyebrow} inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase`}
            >
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rounded-full bg-primary"
              />
              Personalized Mentorship
            </p>

            <h1
              id={headingId}
              className={`${styles.headline} text-3xl font-extrabold tracking-tight text-balance text-foreground sm:text-4xl lg:text-5xl xl:text-[3.35rem] xl:leading-[1.12]`}
            >
              Unlock Your Potential with the{" "}
              <span className="relative inline-block text-primary">
                Right Guidance
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-primary/10 sm:-bottom-0.5 sm:h-2.5"
                />
              </span>
            </h1>

            <p
              className={`${styles.description} mx-auto max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0`}
            >
              MentorLagbe connects students with qualified tutors for
              personalized mentorship and structured tuition programs — from
              tailored 1-on-1 mentoring to curated learning batches.
            </p>

            <div
              className={`${styles.actions} flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start`}
            >
              <Link
                href="/tuitions"
                className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:translate-y-0 sm:w-auto"
              >
                Find a Tutor
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:translate-y-0 sm:w-auto"
              >
                Become a Tutor
              </Link>
            </div>

            <ul
              className={`${styles.trust} flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 pt-1 lg:justify-start`}
            >
              {TRUST_INDICATORS.map((item) => (
                <TrustIndicator key={item} label={item} />
              ))}
            </ul>
          </div>

          <div className={`${styles.imageWrap} relative z-10 mx-auto w-full max-w-[34rem] lg:mx-0 lg:max-w-none`}>
            <div
              aria-hidden="true"
              className={`${styles.floatAccent} absolute -top-4 -left-2 z-20 hidden rounded-2xl border border-border/70 bg-card/90 p-3 shadow-lg backdrop-blur-sm sm:block lg:-left-6`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Learn with confidence
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Guidance that fits your goals
                  </p>
                </div>
              </div>
            </div>

            <div
              className={`${styles.imageFrame} relative overflow-hidden rounded-[1.75rem] border border-border/70 bg-muted/30 shadow-xl shadow-primary/5 ring-1 ring-primary/5`}
            >
              <div className="relative aspect-[4/5] w-full sm:aspect-[5/4] lg:aspect-[4/4.6] xl:aspect-[5/4.8]">
                <Image
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&h=1200&q=80"
                  alt="Students and a mentor collaborating during a learning session"
                  fill
                  priority
                  sizes="(min-width: 1280px) 560px, (min-width: 1024px) 46vw, (min-width: 640px) 34rem, 100vw"
                  className={`${styles.image} object-cover object-center`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-foreground/25 via-foreground/0 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-transparent"
                />
              </div>

              <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3 sm:right-5 sm:bottom-5 sm:left-5">
                <div className="rounded-2xl border border-white/20 bg-background/82 px-4 py-3 shadow-lg backdrop-blur-md">
                  <p className="text-[11px] font-semibold tracking-wide text-primary uppercase">
                    Your learning journey
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    Find mentors who help you grow
                  </p>
                </div>
              </div>
            </div>

            <div
              aria-hidden="true"
              className={`${styles.floatBadge} absolute -right-2 -bottom-4 z-20 rounded-2xl border border-border/70 bg-card/95 p-3.5 shadow-lg backdrop-blur-sm sm:-right-4 sm:-bottom-5`}
            >
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-primary/15 text-primary">
                    <Users className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-accent/20 text-accent-foreground">
                    <BookOpen className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Mentorship that works
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    1-on-1 &amp; group learning
                  </p>
                </div>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 right-6 hidden h-20 w-20 rounded-full border border-primary/15 sm:block"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-8 left-10 hidden h-24 w-24 rounded-full bg-accent/10 blur-2xl sm:block"
            />
          </div>
        </div>
      </div>
    </HomeSection>
  );
}
