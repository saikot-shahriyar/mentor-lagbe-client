"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, FileText, Sparkles } from "lucide-react";

import { apiFetchAuth } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

interface StudentOverview {
  totalAppliedTuitions: number;
  acceptedApplications: number;
  pendingApplications: number;
  currentPlan: "free" | "pro" | string;
}

function StatCard({
  label,
  value,
  icon: Icon,
  hint,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  hint: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">{value}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export default function StudentOverviewPage() {
  const [stats, setStats] = useState<StudentOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        const data = await apiFetchAuth<StudentOverview>("/api/applications/me/overview");
        if (mounted) {
          setStats(data);
          setError(null);
        }
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load dashboard overview.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => {
      mounted = false;
    };
  }, []);

  const planLabel = (stats?.currentPlan || "free").toLowerCase() === "pro" ? "Pro" : "Free";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Student Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your tuition applications and subscription plan.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-start justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-10 w-10 rounded-lg" />
              </div>
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-32" />
            </div>
          ))
        ) : stats ? (
          <>
            <StatCard
              label="Total Applied Tuitions"
              value={String(stats.totalAppliedTuitions ?? 0)}
              icon={FileText}
              hint="Applications you have submitted"
            />
            <StatCard
              label="Accepted Applications"
              value={String(stats.acceptedApplications ?? 0)}
              icon={CheckCircle2}
              hint="Approved by tutors"
            />
            <StatCard
              label="Pending Applications"
              value={String(stats.pendingApplications ?? 0)}
              icon={Clock3}
              hint="Waiting for tutor response"
            />
            <StatCard
              label="Current Plan"
              value={planLabel}
              icon={Sparkles}
              hint={planLabel === "Pro" ? "Pro benefits are active" : "Free plan active"}
            />
          </>
        ) : !error ? (
          <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground sm:col-span-2 xl:col-span-4">
            No overview data available.
          </div>
        ) : null}
      </div>

      {!loading && !error && stats && stats.totalAppliedTuitions === 0 && (
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-semibold text-foreground">No applications yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse approved tuitions and apply to start tracking your applications here.
          </p>
        </div>
      )}
    </div>
  );
}
