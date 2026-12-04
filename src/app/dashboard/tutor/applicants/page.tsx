"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { apiFetchAuth } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import type { ApplicationStatus } from "@/types";

interface TutorApplicant {
  _id: string;
  tuitionId: string;
  tuitionTitle: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  preferredSchedule: string;
  studentNote: string;
  status: ApplicationStatus;
  appliedAt?: string;
}

function formatDate(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const styles: Record<ApplicationStatus, string> = {
    pending: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20",
    accepted: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20",
    rejected: "bg-red-100 text-red-800 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/20",
  };
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${styles[status]}`}>{status}</span>;
}

export default function TutorApplicantsPage() {
  const [items, setItems] = useState<TutorApplicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        const data = await apiFetchAuth<TutorApplicant[]>("/api/tutor/applicants");
        if (mounted) {
          setItems(data);
          setError(null);
        }
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load applicants.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => { mounted = false; };
  }, []);

  const handleStatus = async (app: TutorApplicant, status: "accepted" | "rejected") => {
    if (actingId || app.status !== "pending") return;
    const label = status === "accepted" ? "Accept" : "Reject";
    const ok = window.confirm(`${label} ${app.studentName}'s application for "${app.tuitionTitle}"?`);
    if (!ok) return;

    setActingId(app._id);
    try {
      const updated = await apiFetchAuth<TutorApplicant>(`/api/tutor/applications/${app._id}/status`, {
        method: "PATCH",
        body: { status },
      });
      setItems((prev) => prev.map((it) => (it._id === app._id ? { ...it, ...updated, status: updated.status ?? status } : it)));
      toast.success(`Application ${status}.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update application status.");
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Applicants</h1>
        <p className="mt-1 text-sm text-muted-foreground">Review student applications for your tuition posts and accept or reject pending requests.</p>
      </div>

      {error && <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>}

      <div className="rounded-xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold text-foreground">Applications</h2>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-border p-4 space-y-2">
                <Skeleton className="h-4 w-56" /><Skeleton className="h-3 w-72 max-w-full" /><Skeleton className="h-8 w-40" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-foreground">No applicants yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Applications submitted to your tuitions will appear here.</p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="px-5 py-3 font-medium">Student</th>
                    <th className="px-5 py-3 font-medium">Phone</th>
                    <th className="px-5 py-3 font-medium">Preferred Schedule</th>
                    <th className="px-5 py-3 font-medium">Note</th>
                    <th className="px-5 py-3 font-medium">Tuition</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((app) => (
                    <tr key={app._id} className="border-b border-border align-top last:border-0">
                      <td className="px-5 py-3">
                        <p className="font-medium text-foreground">{app.studentName}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{app.studentEmail}</p>
                        <p className="mt-1 text-xs text-muted-foreground">Applied {formatDate(app.appliedAt)}</p>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">{app.studentPhone || "—"}</td>
                      <td className="px-5 py-3 text-muted-foreground whitespace-pre-line">{app.preferredSchedule || "—"}</td>
                      <td className="px-5 py-3 text-muted-foreground whitespace-pre-line max-w-xs">{app.studentNote || "—"}</td>
                      <td className="px-5 py-3 text-foreground">{app.tuitionTitle}</td>
                      <td className="px-5 py-3"><StatusBadge status={app.status} /></td>
                      <td className="px-5 py-3">
                        {app.status === "pending" ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={actingId === app._id}
                              onClick={() => void handleStatus(app, "accepted")}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {actingId === app._id ? "Saving..." : "Accept"}
                            </button>
                            <button
                              type="button"
                              disabled={actingId === app._id}
                              onClick={() => void handleStatus(app, "rejected")}
                              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/15 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {actingId === app._id ? "Saving..." : "Reject"}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-4 p-4 lg:hidden">
              {items.map((app) => (
                <div key={app._id} className="rounded-xl border border-border bg-background/40 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{app.studentName}</p>
                      <p className="text-xs text-muted-foreground">{app.studentEmail}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="mt-3 space-y-2 text-sm">
                    <p><span className="text-muted-foreground">Phone:</span> <span className="text-foreground">{app.studentPhone || "—"}</span></p>
                    <p><span className="text-muted-foreground">Tuition:</span> <span className="text-foreground">{app.tuitionTitle}</span></p>
                    <p><span className="text-muted-foreground">Schedule:</span> <span className="text-foreground whitespace-pre-line">{app.preferredSchedule || "—"}</span></p>
                    <p><span className="text-muted-foreground">Note:</span> <span className="text-foreground whitespace-pre-line">{app.studentNote || "—"}</span></p>
                    <p className="text-xs text-muted-foreground">Applied {formatDate(app.appliedAt)}</p>
                  </div>
                  {app.status === "pending" && (
                    <div className="mt-4 flex gap-2">
                      <button type="button" disabled={actingId === app._id} onClick={() => void handleStatus(app, "accepted")} className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">Accept</button>
                      <button type="button" disabled={actingId === app._id} onClick={() => void handleStatus(app, "rejected")} className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-destructive/30 bg-destructive/10 px-4 text-sm font-semibold text-destructive hover:bg-destructive/15 disabled:opacity-50">Reject</button>
                    </div>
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
