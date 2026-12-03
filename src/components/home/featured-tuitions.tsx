"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { Tuition } from "@/types";
import { SkeletonCard } from "@/components/home/SkeletonCard";
import { TuitionCard } from "@/components/home/tuition-card";

export function FeaturedTuitions() {
  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await apiFetch<Tuition[]>("/api/tuitions?limit=6");
        if (!cancelled) {
          setTuitions(res ?? []);
          setLoading(false);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load tuitions.");
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
        {[...Array(6)].map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12 text-center">
        <div className="flex items-center justify-center py-8">
          <p className="text-lg font-semibold text-red-600">Could Not Load Tuitions</p>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
          <button onClick={() => window.location.reload()} className="ml-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (tuitions.length === 0) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12 text-center">
        <p className="text-lg font-semibold text-muted-foreground">No approved &amp; active tuitions available</p>
        <p className="mt-2 text-sm text-muted-foreground">Visit Browse Tuitions → /tuitions</p>
        <Link href="/tuitions" className="ml-4 px-4 py-2 bg-primary text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors">
          Browse Tuitions
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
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
  );
}
