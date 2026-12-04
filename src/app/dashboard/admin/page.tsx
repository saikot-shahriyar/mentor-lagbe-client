"use client";

import { useEffect, useState } from "react";
import { BookOpenCheck, DollarSign, GraduationCap, ShieldCheck, Users } from "lucide-react";

import { apiFetchAuth } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

interface RevenueByCurrency {
  currency: string;
  totalAmount: number;
  paymentCount: number;
}

interface AdminStats {
  totalUsers: number;
  totalStudents: number;
  totalTutors: number;
  pendingTuitions: number;
  approvedTuitions: number;
  totalStripeRevenue: number | null;
  revenueByCurrency?: RevenueByCurrency[];
}

function formatCurrency(amount: number, currency = "USD") {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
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

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        const data = await apiFetchAuth<AdminStats>("/api/admin/stats");
        if (mounted) {
          setStats(data);
          setError(null);
        }
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load statistics.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Admin Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor platform users, tuition moderation, and Stripe revenue.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-start justify-between"><Skeleton className="h-4 w-24" /><Skeleton className="h-10 w-10 rounded-lg" /></div>
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-28" />
            </div>
          ))
        ) : stats ? (
          <>
            <StatCard label="Total Users" value={String(stats.totalUsers ?? 0)} icon={Users} hint={`${stats.totalStudents ?? 0} students on platform`} />
            <StatCard label="Total Tutors" value={String(stats.totalTutors ?? 0)} icon={GraduationCap} hint="Registered tutor accounts" />
            <StatCard label="Pending Tuitions" value={String(stats.pendingTuitions ?? 0)} icon={BookOpenCheck} hint="Awaiting admin review" />
            <StatCard label="Approved Tuitions" value={String(stats.approvedTuitions ?? 0)} icon={ShieldCheck} hint="Visible for approval workflow" />
            <StatCard
              label="Total Stripe Revenue"
              value={
                stats.totalStripeRevenue === null
                  ? "Multi-currency"
                  : formatCurrency(stats.totalStripeRevenue ?? 0, "USD")
              }
              icon={DollarSign}
              hint={stats.totalStripeRevenue === null ? "See currency breakdown below" : "Paid Stripe payments (USD)"}
            />
          </>
        ) : null}
      </div>

      {!loading && stats?.revenueByCurrency && stats.revenueByCurrency.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold text-foreground">Revenue by Currency</h2>
          <p className="mt-1 text-sm text-muted-foreground">Only paid/completed Stripe payments are counted.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Currency</th>
                  <th className="py-2 pr-4 font-medium">Total</th>
                  <th className="py-2 font-medium">Payments</th>
                </tr>
              </thead>
              <tbody>
                {stats.revenueByCurrency.map((r) => (
                  <tr key={r.currency} className="border-b border-border last:border-0">
                    <td className="py-3 pr-4 font-medium text-foreground">{r.currency}</td>
                    <td className="py-3 pr-4 text-foreground">{formatCurrency(r.totalAmount, r.currency)}</td>
                    <td className="py-3 text-muted-foreground">{r.paymentCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && !error && stats && (stats.revenueByCurrency?.length ?? 0) === 0 && (
        <div className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
          No paid Stripe transactions yet. Revenue totals will appear after successful payments.
        </div>
      )}
    </div>
  );
}
