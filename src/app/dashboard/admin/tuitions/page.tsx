"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { apiFetchAuth } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

type ApprovalStatus = "pending" | "approved" | "rejected";

interface AdminTuition {
  _id: string;
  title?: string;
  subject?: string;
  classLevel?: string;
  mode?: string;
  tutorName?: string;
  tutorEmail?: string;
  monthlyFee?: number;
  approvalStatus?: ApprovalStatus;
  isActive?: boolean;
  createdAt?: string;
}

const STATUS_OPTIONS: Array<{ label: string; value: "all" | ApprovalStatus }> = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

function formatDate(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function formatMoney(value?: number) {
  if (typeof value !== "number") return "—";
  return `৳${value.toLocaleString()}`;
}

function StatusBadge({ status }: { status?: string }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20",
    approved: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20",
    rejected: "bg-red-100 text-red-800 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/20",
  };
  const s = status || "pending";
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${styles[s] || "bg-muted text-muted-foreground border-border"}`}>{s}</span>;
}

export default function AdminTuitionsPage() {
  const [tuitions, setTuitions] = useState<AdminTuition[]>([]);
  const [filter, setFilter] = useState<"all" | ApprovalStatus>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const q = filter === "all" ? "" : `?status=${filter}`;
        const data = await apiFetchAuth<AdminTuition[]>(`/api/admin/tuitions${q}`);
        if (!cancelled) {
          setTuitions(data);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load tuitions.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [filter]);

  const handleStatus = async (tuition: AdminTuition, status: ApprovalStatus) => {
    if (!tuition._id || tuition.approvalStatus === status) return;
    const ok = window.confirm(`${status === "approved" ? "Approve" : "Reject"} "${tuition.title || "this tuition"}"?`);
    if (!ok) return;
    setActingId(tuition._id);
    try {
      const updated = await apiFetchAuth<AdminTuition>(`/api/admin/tuitions/${tuition._id}/status`, {
        method: "PATCH",
        body: { status },
      });
      setTuitions((prev) => prev.map((t) => (t._id === tuition._id ? { ...t, ...updated } : t)));
      toast.success(`Tuition ${status}.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update tuition status.");
    } finally {
      setActingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Tuition Approval</h1>
          <p className="mt-1 text-sm text-muted-foreground">Review tutor submissions and approve or reject listings.</p>
        </div>
        <div>
          <label htmlFor="statusFilter" className="mb-1.5 block text-sm font-medium text-foreground">Filter by status</label>
          <select
            id="statusFilter"
            value={filter}
            onChange={(e) => {
              setLoading(true);
              setFilter(e.target.value as "all" | ApprovalStatus);
            }}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
          >
            {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {error && <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>}

      <div className="rounded-xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold text-foreground">Tuition Listings</h2>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-2 rounded-lg border border-border p-4">
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-3 w-80 max-w-full" />
                <Skeleton className="h-8 w-40" />
              </div>
            ))}
          </div>
        ) : tuitions.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">No tuitions found for this filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Tuition</th>
                  <th className="px-5 py-3 font-medium">Tutor</th>
                  <th className="px-5 py-3 font-medium">Fee</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Active</th>
                  <th className="px-5 py-3 font-medium">Submitted</th>
                  <th className="px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tuitions.map((t) => (
                  <tr key={t._id} className="border-b border-border align-top last:border-0">
                    <td className="px-5 py-3">
                      <p className="font-medium text-foreground">{t.title || "—"}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{t.subject || "—"} • {t.classLevel || "—"} • {t.mode || "—"}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-foreground">{t.tutorName || "—"}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{t.tutorEmail || "—"}</p>
                    </td>
                    <td className="px-5 py-3 text-foreground">{formatMoney(t.monthlyFee)}</td>
                    <td className="px-5 py-3"><StatusBadge status={t.approvalStatus} /></td>
                    <td className="px-5 py-3 text-muted-foreground">{t.isActive ? "Active" : "Closed"}</td>
                    <td className="px-5 py-3 text-muted-foreground">{formatDate(t.createdAt)}</td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={actingId === t._id || t.approvalStatus === "approved"}
                          onClick={() => void handleStatus(t, "approved")}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={actingId === t._id || t.approvalStatus === "rejected"}
                          onClick={() => void handleStatus(t, "rejected")}
                          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/15 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
