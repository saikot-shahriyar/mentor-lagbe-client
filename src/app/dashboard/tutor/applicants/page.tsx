"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AlertCircle, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";

import { ApiError, apiFetchAuth } from "@/lib/api";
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

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError || error instanceof Error) return error.message || fallback;
  return fallback;
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const styles: Record<ApplicationStatus, string> = {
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

export default function TutorApplicantsPage() {
  const [items, setItems] = useState<TutorApplicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ApplicationStatus>("all");
  const [tuitionFilter, setTuitionFilter] = useState("all");

  const loadApplicants = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const data = await apiFetchAuth<TutorApplicant[]>("/api/tutor/applicants");
      setItems(Array.isArray(data) ? data : []);
      setError(null);
    } catch (e) {
      setError(getErrorMessage(e, "Failed to load applicants."));
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        const data = await apiFetchAuth<TutorApplicant[]>("/api/tutor/applicants");
        if (!mounted) return;
        setItems(Array.isArray(data) ? data : []);
        setError(null);
      } catch (e) {
        if (!mounted) return;
        setError(getErrorMessage(e, "Failed to load applicants."));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => {
      mounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = items.length;
    const pending = items.filter((i) => i.status === "pending").length;
    const accepted = items.filter((i) => i.status === "accepted").length;
    const rejected = items.filter((i) => i.status === "rejected").length;
    return { total, pending, accepted, rejected };
  }, [items]);

  const tuitionOptions = useMemo(() => {
    const titles = Array.from(new Set(items.map((i) => i.tuitionTitle).filter(Boolean)));
    return titles.sort((a, b) => a.localeCompare(b));
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((app) => {
      const matchesSearch =
        !q ||
        app.studentName.toLowerCase().includes(q) ||
        app.studentEmail.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || app.status === statusFilter;
      const matchesTuition = tuitionFilter === "all" || app.tuitionTitle === tuitionFilter;
      return matchesSearch && matchesStatus && matchesTuition;
    });
  }, [items, search, statusFilter, tuitionFilter]);

  const hasActiveFilters = Boolean(search.trim()) || statusFilter !== "all" || tuitionFilter !== "all";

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
      setItems((prev) =>
        prev.map((it) =>
          it._id === app._id ? { ...it, ...updated, status: updated.status ?? status } : it,
        ),
      );
      toast.success(status === "accepted" ? "Application accepted." : "Application rejected.");
    } catch (e) {
      toast.error(getErrorMessage(e, "Failed to update application status."));
      // If status changed elsewhere (e.g. already processed), refresh to reflect server state.
      if (e instanceof ApiError && (e.status === 404 || e.status === 409)) {
        void loadApplicants(false);
      }
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Applicants</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review student applications for your tuition posts and accept or reject pending requests.
        </p>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
          <button
            type="button"
            onClick={() => void loadApplicants()}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-destructive/30 bg-background px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Applicants", value: stats.total },
          { label: "Pending", value: stats.pending },
          { label: "Accepted", value: stats.accepted },
          { label: "Rejected", value: stats.rejected },
        ].map((card) => (
          <div key={card.label} className="rounded-xl border border-border bg-card p-4 shadow-xs">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{card.label}</p>
            <p className="mt-2 text-2xl font-bold text-foreground">{loading ? "—" : card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card shadow-xs">
        <div className="border-b border-border px-5 py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">Applications</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Showing <span className="font-medium text-foreground">{filteredItems.length}</span> of {items.length}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <div className="xl:col-span-1">
                <label htmlFor="applicant-search" className="mb-1.5 block text-sm font-medium text-foreground">Search</label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input
                    id="applicant-search"
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by name or email..."
                    className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="status-filter" className="mb-1.5 block text-sm font-medium text-foreground">Status</label>
                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as "all" | ApplicationStatus)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="all">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label htmlFor="tuition-filter" className="mb-1.5 block text-sm font-medium text-foreground">Tuition</label>
                <select
                  id="tuition-filter"
                  value={tuitionFilter}
                  onChange={(e) => setTuitionFilter(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="all">All tuitions</option>
                  {tuitionOptions.map((title) => (
                    <option key={title} value={title}>{title}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-border p-4 space-y-2">
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-3 w-72 max-w-full" />
                <Skeleton className="h-8 w-40" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-base font-semibold text-foreground">No applicants yet</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Applications will appear here when students apply to your tuition posts.
            </p>
            <Link
              href="/dashboard/tutor/my-tuitions"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:bg-muted"
            >
              View My Tuitions
            </Link>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-base font-semibold text-foreground">No matching applicants</p>
            <p className="mt-2 text-sm text-muted-foreground">Try adjusting your search or filters.</p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => { setSearch(""); setStatusFilter("all"); setTuitionFilter("all"); }}
                className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:bg-muted"
              >
                Clear filters
              </button>
            )}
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
                  {filteredItems.map((app) => (
                    <tr key={app._id} className="border-b border-border align-top last:border-0">
                      <td className="px-5 py-3">
                        <p className="font-medium text-foreground">{app.studentName || "—"}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{app.studentEmail || "—"}</p>
                        <p className="mt-1 text-xs text-muted-foreground">Applied {formatDate(app.appliedAt)}</p>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">{app.studentPhone || "—"}</td>
                      <td className="px-5 py-3 text-muted-foreground whitespace-pre-line">{app.preferredSchedule || "—"}</td>
                      <td className="px-5 py-3 text-muted-foreground whitespace-pre-line max-w-xs">{app.studentNote || "—"}</td>
                      <td className="px-5 py-3 text-foreground">{app.tuitionTitle || "—"}</td>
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
                          <span className="text-xs text-muted-foreground">No actions</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-4 p-4 lg:hidden">
              {filteredItems.map((app) => (
                <div key={app._id} className="rounded-xl border border-border bg-background/40 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">{app.studentName || "—"}</p>
                      <p className="truncate text-xs text-muted-foreground">{app.studentEmail || "—"}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                  <div className="mt-3 space-y-2 text-sm">
                    <p><span className="text-muted-foreground">Phone:</span> <span className="text-foreground">{app.studentPhone || "—"}</span></p>
                    <p><span className="text-muted-foreground">Tuition:</span> <span className="text-foreground">{app.tuitionTitle || "—"}</span></p>
                    <p><span className="text-muted-foreground">Preferred schedule:</span> <span className="whitespace-pre-line text-foreground">{app.preferredSchedule || "—"}</span></p>
                    <p><span className="text-muted-foreground">Note:</span> <span className="whitespace-pre-line text-foreground">{app.studentNote || "—"}</span></p>
                    <p className="text-xs text-muted-foreground">Applied {formatDate(app.appliedAt)}</p>
                  </div>
                  {app.status === "pending" ? (
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        disabled={actingId === app._id}
                        onClick={() => void handleStatus(app, "accepted")}
                        className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {actingId === app._id ? "Saving..." : "Accept"}
                      </button>
                      <button
                        type="button"
                        disabled={actingId === app._id}
                        onClick={() => void handleStatus(app, "rejected")}
                        className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-destructive/30 bg-destructive/10 px-4 text-sm font-semibold text-destructive hover:bg-destructive/15 disabled:opacity-50"
                      >
                        {actingId === app._id ? "Saving..." : "Reject"}
                      </button>
                    </div>
                  ) : (
                    <p className="mt-4 text-xs text-muted-foreground">No actions available for {app.status} applications.</p>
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
