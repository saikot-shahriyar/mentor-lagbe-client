"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { Tuition } from "@/types";
import { SkeletonCard } from "@/components/home/SkeletonCard";
import { TuitionCard } from "@/components/home/tuition-card";
import { HomeSection, SectionHeader } from "./home-section";

export function FeaturedTuitions() {
  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<Tuition[]>("/api/tuitions?limit=6");
        if (!cancelled) {
          setTuitions(res ?? []);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load tuitions.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  return (
    <HomeSection id="featured-tuitions" headingId="featured-tuitions-heading">
      <SectionHeader
        headingId="featured-tuitions-heading"
        eyebrow="Latest Tuitions"
        title="Recently Posted Tuition Opportunities"
        description="Explore the latest approved tuition listings posted by verified tutors."
      />

      {loading ? (
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : error ? (
        <div className="mt-12 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center sm:p-12">
          <p className="text-lg font-semibold text-foreground">Could Not Load Tuitions</p>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retry
          </button>
        </div>
      ) : tuitions.length === 0 ? (
        <div className="mt-12 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center sm:p-12">
          <p className="text-lg font-semibold text-foreground">No approved tuitions available</p>
          <p className="mt-2 text-sm text-muted-foreground">New tuition listings will appear here once approved.</p>
          <Link href="/tuitions" className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            Browse Tuitions
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tuitions.map((t) => (
            <TuitionCard
              key={t._id}
              id={t._id}
              title={t.title}
              subject={t.subject}
              classLevel={t.classLevel}
              mode={t.mode}
              monthlyFee={t.monthlyFee}
              tutorName={t.tutorName}
              bannerImage={t.bannerImage}
            />
          ))}
        </div>
      )}
    </HomeSection>
  );
}
