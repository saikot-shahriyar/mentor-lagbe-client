"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { apiFetch } from "@/lib/api";
import type { PlatformStats } from "@/types";
import { HomeSection, SectionHeader } from "./home-section";
import { Skeleton } from "@/components/ui/skeleton";

function UsersIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2h11A2.5 2.5 0 0 1 20 4.5v15A2.5 2.5 0 0 1 17.5 20H6.5A2.5 2.5 0 0 1 4 19.5Z" />
      <path d="M13 2v4" />
      <path d="M9 2v4" />
      <path d="M13 8v4" />
      <path d="M9 8v4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-xl border border-border bg-card p-6 text-center shadow-xs sm:p-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        {icon}
      </span>
      <p className="mt-3 text-3xl font-extrabold tracking-tight text-foreground">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export function PlatformStats() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<PlatformStats>("/api/stats");
        if (!cancelled) {
          setStats(res);
          setLoading(false);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load platform statistics.");
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  if (loading) {
    return (
      <HomeSection id="platform-stats" headingId="platform-stats-heading" variant="muted">
        <SectionHeader
          headingId="platform-stats-heading"
          eyebrow="Platform Statistics"
          title="Live MentorLagbe Community Metrics"
          description="Real-time counts from our active tutors, students, and approved tuition listings."
        />
        <div className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="flex h-full flex-col items-center justify-center rounded-xl border border-border bg-card p-6 text-center shadow-xs sm:p-8"
            >
              <Skeleton className="h-12 w-12 rounded-full" />
              <Skeleton className="mt-3 h-8 w-16" />
              <Skeleton className="mt-2 h-4 w-28" />
            </div>
          ))}
        </div>
      </HomeSection>
    );
  }

  if (error) {
    return (
      <HomeSection id="platform-stats" headingId="platform-stats-heading" variant="muted">
        <SectionHeader
          headingId="platform-stats-heading"
          eyebrow="Platform Statistics"
          title="Live MentorLagbe Community Metrics"
          description="Real-time counts from our active tutors, students, and approved tuition listings."
        />
        <div className="mt-12 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center text-sm text-muted-foreground sm:p-12">
          <p className="text-lg font-semibold text-foreground">Could Not Load Platform Statistics</p>
          <p className="mt-2">{error}</p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Retry
          </button>
        </div>
      </HomeSection>
    );
  }

  const statsList: Array<{ id: string; label: string; value: number; icon: ReactNode }> = stats
    ? [
        {
          id: "totalTutors",
          label: "Total Tutors",
          value: stats.totalTutors,
          icon: <UsersIcon />,
        },
        {
          id: "totalStudents",
          label: "Total Students",
          value: stats.totalStudents,
          icon: <UsersIcon />,
        },
        {
          id: "activeTuitions",
          label: "Active Tuitions",
          value: stats.activeTuitions,
          icon: <BookIcon />,
        },
        {
          id: "acceptedApplications",
          label: "Accepted Applications",
          value: stats.acceptedApplications,
          icon: <CheckIcon />,
        },
      ]
    : [];

  return (
    <HomeSection id="platform-stats" headingId="platform-stats-heading" variant="muted">
      <SectionHeader
        headingId="platform-stats-heading"
        eyebrow="Platform Statistics"
        title="Live MentorLagbe Community Metrics"
        description="Real-time counts from our active tutors, students, and approved tuition listings."
      />
      <div className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
        {statsList.map((stat) => (
          <StatCard key={stat.id} label={stat.label} value={stat.value} icon={stat.icon} />
        ))}
      </div>
    </HomeSection>
  );
}
