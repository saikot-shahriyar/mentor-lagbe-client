"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { TuitionCard } from "@/components/home/tuition-card";
import { SkeletonCard } from "@/components/home/SkeletonCard";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { Tuition } from "@/types";

const SUBJECT_OPTIONS = ["Mathematics", "Physics", "Programming", "IELTS"];

const CLASS_LEVEL_OPTIONS = [
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
];

const MODE_OPTIONS = ["Online", "Offline"];

const SEARCH_DEBOUNCE_MS = 300;

function TuitionsResultsSkeleton() {
  return (
    <div
      aria-label="Loading tuition listings"
      className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {[...Array(6)].map((_, index) => (
        <SkeletonCard key={index}>
          <Skeleton className="h-32 w-full" />
        </SkeletonCard>
      ))}
    </div>
  );
}

function TuitionsPageSkeleton() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <section className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="h-8 w-64 animate-pulse rounded-md bg-muted" />
        <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded-md bg-muted" />
      </section>
      <div className="mt-8 rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
      <TuitionsResultsSkeleton />
    </main>
  );
}

function BrowseTuitions() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlSearch = (searchParams.get("search") ?? "").trim();

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [mode, setMode] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevUrlSearchRef = useRef(urlSearch);

  const clearPendingSearchTimer = useCallback(() => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
  }, []);

  // Keep the local input in sync when the URL changes (e.g., back/forward navigation).
  useEffect(() => {
    if (prevUrlSearchRef.current !== urlSearch) {
      prevUrlSearchRef.current = urlSearch;
      setSearchInput((current) =>
        current.trim() === urlSearch ? current : urlSearch,
      );
    }
  }, [urlSearch]);

  const commitSearch = useCallback(
    (value: string) => {
      const trimmed = value.trim();
      if (trimmed === urlSearch) {
        return;
      }
      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) {
        params.set("search", trimmed);
      } else {
        params.delete("search");
      }
      const queryString = params.toString();
      router.push(
        queryString ? `${pathname}?${queryString}` : pathname,
        { scroll: false },
      );
    },
    [pathname, router, searchParams, urlSearch],
  );

  // Debounce search input before syncing it to the URL.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (urlSearch === trimmed) {
      clearPendingSearchTimer();
      return;
    }

    clearPendingSearchTimer();
    searchTimerRef.current = setTimeout(() => {
      searchTimerRef.current = null;
      commitSearch(searchInput);
    }, SEARCH_DEBOUNCE_MS);

    return clearPendingSearchTimer;
  }, [clearPendingSearchTimer, commitSearch, searchInput, urlSearch]);

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") {
      return;
    }
    event.preventDefault();
    clearPendingSearchTimer();
    commitSearch(searchInput);
  };

  const handleClearSearch = () => {
    clearPendingSearchTimer();
    setSearchInput("");
    commitSearch("");
  };

  const clearFilters = () => {
    clearPendingSearchTimer();
    setSearchInput("");
    setSubject("");
    setClassLevel("");
    setMode("");
    commitSearch("");
  };

  // Fetch tuitions from the backend whenever the URL search param changes.
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (urlSearch) {
          params.set("search", urlSearch);
        }
        const queryString = params.toString();
        const res = await apiFetch<Tuition[]>(
          queryString ? `/api/tuitions?${queryString}` : "/api/tuitions",
          { signal: controller.signal },
        );
        if (cancelled) {
          return;
        }
        setTuitions(res ?? []);
      } catch (e) {
        if (cancelled || controller.signal.aborted) {
          return;
        }
        setError(e instanceof Error ? e.message : "Failed to load tuitions.");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [reloadKey, urlSearch]);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Page Header */}
      <section className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Find Your Perfect Tuition
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Browse approved tuition listings and find the right tutor for your
          learning goals.
        </p>
      </section>

      {/* Search and Filter Controls */}
      <section
        aria-label="Search and filter tuitions"
        className="mt-8 rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="sm:col-span-2 lg:col-span-2">
            <label
              htmlFor="tuition-search"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Search
            </label>
            <div className="relative">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                id="tuition-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search by tuition title or subject..."
                className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-10 text-sm text-foreground shadow-xs outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
              />
              {searchInput.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="subject-filter"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Subject
            </label>
            <select
              id="subject-filter"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All Subjects</option>
              {SUBJECT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="class-level-filter"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Class Level
            </label>
            <select
              id="class-level-filter"
              value={classLevel}
              onChange={(event) => setClassLevel(event.target.value)}
              className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All Levels</option>
              {CLASS_LEVEL_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end lg:flex-col lg:items-stretch">
            <div className="flex-1">
              <label
                htmlFor="mode-filter"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                Mode
              </label>
              <select
                id="mode-filter"
                value={mode}
                onChange={(event) => setMode(event.target.value)}
                className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">All Modes</option>
                {MODE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {(urlSearch || searchInput || subject || classLevel || mode) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm">
            <p className="text-muted-foreground">
              {urlSearch ? (
                <>
                  Showing results for{" "}
                  <span className="font-semibold text-foreground">
                    &ldquo;{urlSearch}&rdquo;
                  </span>
                </>
              ) : (
                "Active search/filter inputs"
              )}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Clear Search
            </button>
          </div>
        )}
      </section>

      {/* Results Area */}
      {loading ? (
        <TuitionsResultsSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="mt-8 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center text-sm text-muted-foreground sm:p-12"
        >
          <p className="text-lg font-semibold text-foreground">
            Could Not Load Tuitions
          </p>
          <p className="mt-2">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Retry
          </button>
        </div>
      ) : tuitions.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center text-sm text-muted-foreground sm:p-12">
          <p className="text-lg font-semibold text-foreground">
            No Tuition Listings Found
          </p>
          <p className="mt-2">
            {urlSearch
              ? `We couldn't find any approved tuition listings matching "${urlSearch}".`
              : "No approved and active tuition listings are available right now."}
          </p>
          {urlSearch && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <section aria-label="Tuition listings" className="mt-8">
          <p className="mb-4 text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {tuitions.length}
            </span>{" "}
            {tuitions.length === 1 ? "tuition listing" : "tuition listings"}
          </p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tuitions.map((tuition) => (
              <TuitionCard
                key={tuition._id}
                id={tuition._id}
                title={tuition.title}
                subject={tuition.subject}
                classLevel={tuition.classLevel}
                mode={tuition.mode}
                monthlyFee={tuition.monthlyFee}
                tutorName={tuition.tutorName}
                bannerImage={tuition.bannerImage}
                location={tuition.location}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function BrowseTuitionsPage() {
  return (
    <Suspense fallback={<TuitionsPageSkeleton />}>
      <BrowseTuitions />
    </Suspense>
  );
}
