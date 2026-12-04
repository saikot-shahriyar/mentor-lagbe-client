"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { apiFetchAuth } from "@/lib/api";
import { useAuthSession } from "@/hooks/use-auth-session";
import { Skeleton } from "@/components/ui/skeleton";
import type { Role } from "@/types";

interface AdminUser {
  _id: string;
  name?: string;
  email?: string;
  image?: string | null;
  role?: Role;
  plan?: "free" | "pro";
  createdAt?: string;
  phone?: string | null;
  emailVerified?: boolean;
}

const ROLES: Role[] = ["student", "tutor", "admin"];

function formatDate(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuthSession();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const data = await apiFetchAuth<AdminUser[]>("/api/admin/users");
        if (!cancelled) {
          setUsers(data);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load users.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRoleChange = async (target: AdminUser, role: Role) => {
    if (!target._id || target.role === role) return;
    if (currentUser?.id === target._id) {
      toast.error("You cannot change your own role.");
      return;
    }

    const ok = window.confirm(`Change ${target.name || target.email || "this user"}'s role to ${role}?`);
    if (!ok) return;

    setSavingId(target._id);
    try {
      const updated = await apiFetchAuth<AdminUser>(`/api/admin/users/${target._id}/role`, {
        method: "PATCH",
        body: { role },
      });
      setUsers((prev) => prev.map((u) => (u._id === target._id ? { ...u, ...updated } : u)));
      toast.success("User role updated.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update role.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">User Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">View registered users and manage roles.</p>
      </div>

      {error && <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>}

      <div className="rounded-xl border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-base font-semibold text-foreground">All Users</h2>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-56" /></div>
                <Skeleton className="h-9 w-28 rounded-lg" />
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Plan</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 font-medium">Change Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = currentUser?.id === u._id;
                  return (
                    <tr key={u._id} className="border-b border-border last:border-0 align-middle">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {u.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={u.image} alt={u.name || "User"} className="h-9 w-9 rounded-full border border-border object-cover" />
                          ) : (
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                              {(u.name || "U").slice(0, 2).toUpperCase()}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">{u.name || "Unnamed user"} {isSelf && <span className="text-xs text-muted-foreground">(You)</span>}</p>
                            <p className="truncate text-xs text-muted-foreground">{u.email || "—"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 capitalize text-foreground">{u.role || "—"}</td>
                      <td className="px-5 py-3 capitalize text-muted-foreground">{u.plan || "free"}</td>
                      <td className="px-5 py-3 text-muted-foreground">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3">
                        <select
                          value={u.role || "student"}
                          disabled={isSelf || savingId === u._id}
                          onChange={(e) => void handleRoleChange(u, e.target.value as Role)}
                          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                          aria-label={`Change role for ${u.name || u.email || "user"}`}
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
