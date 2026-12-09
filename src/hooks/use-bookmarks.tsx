"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { usePathname, useRouter } from "next/navigation";

import { useAuthSession } from "@/hooks/use-auth-session";
import { ApiError, apiFetchAuth } from "@/lib/api";
import type { BookmarkListData, BookmarkMutationData, BookmarkedTuition } from "@/types";

type BookmarkStatus = "idle" | "loading" | "ready" | "error";

type ToggleResult =
  | { ok: true }
  | { ok: false; reason: string; status?: number };

type BookmarksContextValue = {
  bookmarks: BookmarkedTuition[];
  bookmarkedIds: Set<string>;
  bookmarkCount: number;
  plan: "free" | "pro" | null;
  limit: number | null;
  status: BookmarkStatus;
  error: string | null;
  isLoading: boolean;
  isReady: boolean;
  canUseBookmarks: boolean;
  isStudent: boolean;
  isAuthenticated: boolean;
  authStatus: "loading" | "authenticated" | "unauthenticated";
  refresh: () => Promise<void>;
  toggleBookmark: (tuitionId: string) => Promise<ToggleResult>;
  isBookmarked: (tuitionId: string) => boolean;
  isPending: (tuitionId: string) => boolean;
  requestSignIn: () => void;
};

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

function isStudentPlan(value: unknown): value is "free" | "pro" {
  return value === "free" || value === "pro";
}

export function BookmarksProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { status: authStatus, user } = useAuthSession();

  const [bookmarks, setBookmarks] = useState<BookmarkedTuition[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [plan, setPlan] = useState<"free" | "pro" | null>(null);
  const [limit, setLimit] = useState<number | null>(null);
  const [status, setStatus] = useState<BookmarkStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<Record<string, boolean>>({});

  const inFlightRef = useRef<Set<string>>(new Set());
  const mountedRef = useRef(true);
  const hasFetchedForUserRef = useRef<string | null>(null);
  const activeUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isAuthenticated = authStatus === "authenticated" && !!user;
  const isStudent = isAuthenticated && user?.role === "student";
  const canUseBookmarks = isStudent;

  const resetState = useCallback(() => {
    setBookmarks([]);
    setBookmarkedIds(new Set());
    setBookmarkCount(0);
    setPlan(null);
    setLimit(null);
    setError(null);
    setStatus("idle");
    setPendingIds({});
    inFlightRef.current.clear();
    hasFetchedForUserRef.current = null;
  }, []);

  const applyBookmarkMeta = useCallback(
    (data: Pick<BookmarkListData | BookmarkMutationData, "bookmarkCount" | "plan" | "limit">) => {
      setBookmarkCount(typeof data.bookmarkCount === "number" ? data.bookmarkCount : 0);
      setPlan(isStudentPlan(data.plan) ? data.plan : null);
      setLimit(typeof data.limit === "number" ? data.limit : null);
    },
    [],
  );

  const refresh = useCallback(async () => {
    const currentUserId = user?.id;
    if (!canUseBookmarks || !currentUserId) {
      resetState();
      return;
    }

    setStatus((prev) => (prev === "ready" ? prev : "loading"));
    setError(null);
    try {
      const data = await apiFetchAuth<BookmarkListData>("/api/users/me/bookmarks", { method: "GET" });
      if (!mountedRef.current) return;
      // Ignore stale responses after account switch/logout.
      if (activeUserIdRef.current !== currentUserId) return;

      const nextBookmarks = Array.isArray(data.bookmarks) ? data.bookmarks : [];
      const ids = new Set(nextBookmarks.map((b) => b._id));
      setBookmarks(nextBookmarks);
      setBookmarkedIds(ids);
      applyBookmarkMeta({
        bookmarkCount: typeof data.bookmarkCount === "number" ? data.bookmarkCount : ids.size,
        plan: data.plan,
        limit: data.limit ?? null,
      });
      setStatus("ready");
      hasFetchedForUserRef.current = currentUserId;
    } catch (e) {
      if (!mountedRef.current) return;
      if (activeUserIdRef.current !== currentUserId) return;
      if (e instanceof ApiError && e.status === 401) {
        // Session expired/invalid; clear bookmark state to avoid stale cross-session data.
        resetState();
        return;
      }
      const message = e instanceof ApiError ? e.message : "Failed to load saved tuitions.";
      setError(message);
      setStatus("error");
      console.error("Failed to load bookmarks:", e);
    }
  }, [applyBookmarkMeta, canUseBookmarks, resetState, user]);

  useEffect(() => {
    if (authStatus === "loading") return;
    if (!isStudent || !user?.id) {
      activeUserIdRef.current = null;
      // Defer reset to avoid synchronous setState inside the effect body (lint rule).
      const timeoutId = window.setTimeout(() => {
        resetState();
      }, 0);
      return () => window.clearTimeout(timeoutId);
    }
    activeUserIdRef.current = user.id;
    // If account switched, clear stale data before fetching for the new student.
    if (hasFetchedForUserRef.current && hasFetchedForUserRef.current !== user.id) {
      setBookmarks([]);
      setBookmarkedIds(new Set());
      setBookmarkCount(0);
      setPlan(null);
      setLimit(null);
      setError(null);
      setStatus("loading");
      hasFetchedForUserRef.current = null;
    }
    if (hasFetchedForUserRef.current === user.id) return;
    void refresh();
  }, [authStatus, isStudent, refresh, resetState, user]);

  const isBookmarked = useCallback((tuitionId: string) => bookmarkedIds.has(tuitionId), [bookmarkedIds]);
  const isPending = useCallback((tuitionId: string) => Boolean(pendingIds[tuitionId]), [pendingIds]);

  const setIdPending = useCallback((tuitionId: string, value: boolean) => {
    setPendingIds((prev) => {
      if (value) {
        if (prev[tuitionId]) return prev;
        return { ...prev, [tuitionId]: true };
      }
      if (!prev[tuitionId]) return prev;
      const next = { ...prev };
      delete next[tuitionId];
      return next;
    });
  }, []);

  const requestSignIn = useCallback(() => {
    const next = pathname || "/tuitions";
    router.push("/sign-in?next=" + encodeURIComponent(next));
  }, [pathname, router]);

  const toggleBookmark = useCallback(async (tuitionId: string): Promise<ToggleResult> => {
    if (authStatus === "loading") {
      toast.message("Checking your session. Please try again.");
      return { ok: false, reason: "auth-loading" };
    }

    if (!isAuthenticated || !user) {
      toast.error("Please sign in as a student to save tuitions.", {
        action: { label: "Sign in", onClick: requestSignIn },
      });
      return { ok: false, reason: "unauthenticated" };
    }

    if (user.role !== "student") {
      toast.error("Only students can save tuitions.");
      return { ok: false, reason: "forbidden-role" };
    }

    if (!tuitionId || inFlightRef.current.has(tuitionId)) {
      return { ok: false, reason: "busy" };
    }

    inFlightRef.current.add(tuitionId);
    setIdPending(tuitionId, true);

    const wasBookmarked = bookmarkedIds.has(tuitionId);

    try {
      const data = wasBookmarked
        ? await apiFetchAuth<BookmarkMutationData>("/api/users/me/bookmarks/" + encodeURIComponent(tuitionId), {
            method: "DELETE",
          })
        : await apiFetchAuth<BookmarkMutationData>("/api/users/me/bookmarks", {
            method: "POST",
            body: { tuitionId },
          });

      if (!mountedRef.current) return { ok: true };

      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (wasBookmarked) next.delete(tuitionId);
        else next.add(tuitionId);
        return next;
      });
      if (wasBookmarked) {
        setBookmarks((prev) => prev.filter((b) => b._id !== tuitionId));
      }
      applyBookmarkMeta(data);
      setStatus("ready");
      setError(null);

      if (wasBookmarked) {
        toast.success(data.removed === false ? "Bookmark was already removed." : "Tuition removed from bookmarks.");
      } else {
        toast.success("Tuition saved to bookmarks.");
        if (data.plan === "free" && typeof data.limit === "number" && data.limit - data.bookmarkCount === 1) {
          toast.message("You have 1 bookmark slot left on the Free plan (" + data.bookmarkCount + "/" + data.limit + ").");
        }
        // Refresh to hydrate full bookmark records for Saved Tuitions dashboard consistency.
        void refresh();
      }

      return { ok: true };
    } catch (e) {
      if (!mountedRef.current) return { ok: false, reason: "unmounted" };

      if (e instanceof ApiError) {
        if (e.status === 401) {
          resetState();
          toast.error("Your session expired. Please sign in again.", {
            action: { label: "Sign in", onClick: requestSignIn },
          });
          return { ok: false, reason: "unauthorized", status: 401 };
        }
        if (e.status === 403) {
          const isLimit = /limit/i.test(e.message || "");
          if (isLimit) {
            toast.error(e.message || "Free plan bookmark limit reached.", {
              action: { label: "View Pro plans", onClick: () => router.push("/pricing") },
            });
          } else {
            toast.error(e.message || "You do not have permission to bookmark this tuition.");
          }
          void refresh();
          return { ok: false, reason: "forbidden", status: 403 };
        }
        if (e.status === 404) {
          toast.error("This tuition is no longer available for bookmarking.");
          setBookmarkedIds((prev) => {
            if (!prev.has(tuitionId)) return prev;
            const next = new Set(prev);
            next.delete(tuitionId);
            return next;
          });
          setBookmarks((prev) => prev.filter((b) => b._id !== tuitionId));
          void refresh();
          return { ok: false, reason: "not-found", status: 404 };
        }
        if (e.status === 409) {
          setBookmarkedIds((prev) => {
            if (prev.has(tuitionId)) return prev;
            const next = new Set(prev);
            next.add(tuitionId);
            return next;
          });
          toast.message("This tuition is already in your bookmarks.");
          void refresh();
          return { ok: false, reason: "duplicate", status: 409 };
        }

        toast.error(e.message || "Failed to update bookmark. Please try again.");
        return { ok: false, reason: "api-error", status: e.status };
      }

      console.error("Bookmark toggle failed:", e);
      toast.error("Network error. Please check your connection and try again.");
      return { ok: false, reason: "network" };
    } finally {
      inFlightRef.current.delete(tuitionId);
      if (mountedRef.current) setIdPending(tuitionId, false);
    }
  }, [
    applyBookmarkMeta,
    authStatus,
    bookmarkedIds,
    isAuthenticated,
    requestSignIn,
    refresh,
    resetState,
    router,
    setIdPending,
    user,
  ]);

  const value = useMemo<BookmarksContextValue>(() => ({
    bookmarks,
    bookmarkedIds,
    bookmarkCount,
    plan,
    limit,
    status,
    error,
    isLoading: status === "loading",
    isReady: status === "ready",
    canUseBookmarks,
    isStudent,
    isAuthenticated,
    authStatus,
    refresh,
    toggleBookmark,
    isBookmarked,
    isPending,
    requestSignIn,
  }), [
    authStatus,
    bookmarkCount,
    bookmarkedIds,
    bookmarks,
    canUseBookmarks,
    error,
    isAuthenticated,
    isBookmarked,
    isPending,
    isStudent,
    limit,
    plan,
    refresh,
    requestSignIn,
    status,
    toggleBookmark,
  ]);

  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
}

export function useBookmarks(): BookmarksContextValue {
  const ctx = useContext(BookmarksContext);
  if (!ctx) {
    throw new Error("useBookmarks must be used within a BookmarksProvider");
  }
  return ctx;
}
