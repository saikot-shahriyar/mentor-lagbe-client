"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CalendarDays, Mail, Phone, UserRound } from "lucide-react";

import { apiFetchAuth } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import type { Application } from "@/types";

type MyApplication = Application & { tutorName?: string };

function formatDate(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function formatMoney(value?: number) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return `৳${value.toLocaleString()}/mo`;
}

function StatusBadge({ status }: { status: Application["status"] }) {
  const styles: Record<Application["status"], string> = {
    pending:
      "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20",
    accepted:
      "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20",
    rejected:
      "bg-red-100 text-red-800 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/20",
  };
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState<MyApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        const data = await apiFetchAuth<MyApplication[]>("/api/applications/me");
        if (mounted) {
          setApplications(data);
          setError(null);
        }
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load applications.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => {
      mounted = false;
    };
  }, []);

  const handleCancel = async (app: MyApplication) => {
    if (app.status !== "pending" || cancellingId) return;
    const ok = window.confirm(`Cancel your application for "${app.tuitionTitle}"? This cannot be undone.`);
    if (!ok) return;

    setCancellingId(app._id);
    try {
      await apiFetchAuth<{ _id: string }>(`/api/applications/${app._id}`, { method: "DELETE" });
      setApplications((prev) => prev.filter((a) => a._id !== app._id));
      toast.success("Application cancelled.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to cancel application.");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">My Applications</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View your tuition applications and cancel pending ones if needed.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold text-foreground">Applications</h2>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-border p-4 space-y-2">
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-3 w-72 max-w-full" />
                <Skeleton className="h-8 w-28" />
              </div>
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-foreground">No applications yet</p>
            <p className="mt-1 text-sm text-muted-foreground">When you apply for a tuition, it will appear here.</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="px-5 py-3 font-medium">Tuition</th>
                    <th className="px-5 py-3 font-medium">Tutor</th>
                    <th className="px-5 py-3 font-medium">Monthly Fee</th>
                    <th className="px-5 py-3 font-medium">Applied Date</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app._id} className="border-b border-border align-top last:border-0">
                      <td className="px-5 py-3">
                        <p className="font-medium text-foreground">{app.tuitionTitle}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{app.subject}</p>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-foreground">{app.tutorName || "Tutor"}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{app.tutorEmail}</p>
                      </td>
                      <td className="px-5 py-3 text-foreground">{formatMoney(app.monthlyFee)}</td>
                      <td className="px-5 py-3 text-muted-foreground">{formatDate(app.appliedAt)}</td>
                      <td className="px-5 py-3"><StatusBadge status={app.status} /></td>
                      <td className="px-5 py-3">
                        {app.status === "pending" ? (
                          <button
                            type="button"
                            onClick={() => void handleCancel(app)}
                            disabled={cancellingId === app._id}
                            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/15 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {cancellingId === app._id ? "Cancelling..." : "Cancel"}
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-4 p-4 md:hidden">
              {applications.map((app) => (
                <div key={app._id} className="rounded-xl border border-border bg-background/40 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{app.tuitionTitle}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{app.subject}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="mt-4 space-y-2 text-sm">
                    <p className="flex items-center gap-2 text-muted-foreground"><UserRound className="h-4 w-4" /> <span className="text-foreground">{app.tutorName || "Tutor"}</span></p>
                    <p className="flex items-center gap-2 text-muted-foreground"><Mail className="h-4 w-4" /> <span className="break-all">{app.tutorEmail}</span></p>
                    <p className="flex items-center gap-2 text-muted-foreground"><Phone className="h-4 w-4" /> <span>{formatMoney(app.monthlyFee)}</span></p>
                    <p className="flex items-center gap-2 text-muted-foreground"><CalendarDays className="h-4 w-4" /> <span>Applied {formatDate(app.appliedAt)}</span></p>
                  </div>
                  {app.status === "pending" && (
                    <button
                      type="button"
                      onClick={() => void handleCancel(app)}
                      disabled={cancellingId === app._id}
                      className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg border border-destructive/30 bg-destructive/10 px-4 text-sm font-semibold text-destructive hover:bg-destructive/15 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {cancellingId === app._id ? "Cancelling..." : "Cancel Application"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
