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
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetchPaginated } from "@/lib/api";
import type { PaginationMeta, Tuition, TuitionMode } from "@/types";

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
  "SSC",
  "HSC",
];

const MODE_OPTIONS: TuitionMode[] = ["Online", "Offline"];

const DEFAULT_PAGE_SIZE = 9;
const SEARCH_DEBOUNCE_MS = 300;
const POSITIVE_INT_REGEX = /^[1-9]\d*$/;

function normalizeModeParam(rawMode: string): string {
  const trimmed = rawMode.trim().toLowerCase();
  if (trimmed === "online") return "Online";
  if (trimmed === "offline") return "Offline";
  return rawMode.trim();
}

function parsePageParam(rawPage: string | null): {
  page: number;
  isInvalid: boolean;
} {
  if (rawPage === null || rawPage.trim() === "") {
    return { page: 1, isInvalid: false };
  }
  const trimmed = rawPage.trim();
  if (!POSITIVE_INT_REGEX.test(trimmed)) {
    return { page: 1, isInvalid: true };
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return { page: 1, isInvalid: true };
  }
  return { page: parsed, isInvalid: false };
}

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
          <Skeleton className="h-11 w-full sm:col-span-2 lg:col-span-2" />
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
  const urlSubject = (searchParams.get("subject") ?? "").trim();
  const urlClassLevel = (searchParams.get("classLevel") ?? "").trim();
  const urlMode = normalizeModeParam(searchParams.get("mode") ?? "");
  const { page: urlPage, isInvalid: isInvalidPageParam } = parsePageParam(
    searchParams.get("page"),
  );

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(!isInvalidPageParam);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevUrlSearchRef = useRef(urlSearch);

  const clearPendingSearchTimer = useCallback(() => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
  }, []);

  // Keep the local search input in sync when the URL changes (e.g., back/forward navigation).
  useEffect(() => {
    if (prevUrlSearchRef.current !== urlSearch) {
      prevUrlSearchRef.current = urlSearch;
      setSearchInput((current) =>
        current.trim() === urlSearch ? current : urlSearch,
      );
    }
  }, [urlSearch]);

  const updateUrlParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        const trimmed = value?.trim() ?? "";
        if (trimmed) {
          params.set(key, trimmed);
        } else {
          params.delete(key);
        }
      }
      const nextQuery = params.toString();
      const currentQuery = searchParams.toString();
      if (nextQuery === currentQuery) {
        return;
      }
      router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  const commitSearch = useCallback(
    (value: string) => {
      const trimmed = value.trim();
      if (trimmed === urlSearch) {
        return;
      }
      // Reset pagination to page 1 when search changes.
      updateUrlParams({ search: trimmed, page: null });
    },
    [updateUrlParams, urlSearch],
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

  const handleFilterChange = (
    key: "subject" | "classLevel" | "mode",
    value: string,
  ) => {
    // Reset pagination to page 1 whenever a filter changes.
    updateUrlParams({
      [key]: value || null,
      page: null,
    });
  };

  const handleClearAllFilters = () => {
    // Reset filters and page while preserving the current search query.
    updateUrlParams({
      subject: null,
      classLevel: null,
      mode: null,
      page: null,
    });
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage === urlPage) {
      return;
    }
    updateUrlParams({
      page: nextPage === 1 ? null : String(nextPage),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleGoToPageOne = () => {
    updateUrlParams({ page: null });
  };

  const hasActiveFilters = Boolean(urlSubject || urlClassLevel || urlMode);

  // Fetch paginated tuitions from the backend whenever URL params change.
  useEffect(() => {
    if (isInvalidPageParam) {
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set("page", String(urlPage));
        params.set("limit", String(DEFAULT_PAGE_SIZE));
        if (urlSearch) params.set("search", urlSearch);
        if (urlSubject) params.set("subject", urlSubject);
        if (urlClassLevel) params.set("classLevel", urlClassLevel);
        if (urlMode) params.set("mode", urlMode);

        const res = await apiFetchPaginated<Tuition[]>(
          `/api/tuitions?${params.toString()}`,
          { signal: controller.signal },
        );
        if (cancelled) {
          return;
        }
        setTuitions(res.data ?? []);
        setPagination(res.pagination);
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
  }, [
    isInvalidPageParam,
    reloadKey,
    urlClassLevel,
    urlMode,
    urlPage,
    urlSearch,
    urlSubject,
  ]);

  const subjectOptions =
    urlSubject && !SUBJECT_OPTIONS.includes(urlSubject)
      ? [urlSubject, ...SUBJECT_OPTIONS]
      : SUBJECT_OPTIONS;

  const classLevelOptions =
    urlClassLevel && !CLASS_LEVEL_OPTIONS.includes(urlClassLevel)
      ? [urlClassLevel, ...CLASS_LEVEL_OPTIONS]
      : CLASS_LEVEL_OPTIONS;

  const isOutOfRangePage =
    Boolean(pagination) &&
    pagination!.totalItems > 0 &&
    urlPage > pagination!.totalPages;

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
              value={urlSubject}
              onChange={(event) =>
                handleFilterChange("subject", event.target.value)
              }
              className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All Subjects</option>
              {subjectOptions.map((option) => (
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
              value={urlClassLevel}
              onChange={(event) =>
                handleFilterChange("classLevel", event.target.value)
              }
              className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All Classes</option>
              {classLevelOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="mode-filter"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Mode
            </label>
            <select
              id="mode-filter"
              value={urlMode}
              onChange={(event) =>
                handleFilterChange("mode", event.target.value)
              }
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

        {(urlSearch || hasActiveFilters) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm">
            <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
              <span>Active:</span>
              {urlSearch && (
                <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                  Search: &ldquo;{urlSearch}&rdquo;
                </span>
              )}
              {urlSubject && (
                <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                  Subject: {urlSubject}
                </span>
              )}
              {urlClassLevel && (
                <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                  Class: {urlClassLevel}
                </span>
              )}
              {urlMode && (
                <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                  Mode: {urlMode}
                </span>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Clear All
              </button>
            )}
          </div>
        )}
      </section>

      {/* Results Area */}
      {isInvalidPageParam ? (
        <div className="mt-8 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center text-sm text-muted-foreground sm:p-12">
          <p className="text-lg font-semibold text-foreground">
            Invalid Page Number
          </p>
          <p className="mt-2">
            The requested page number in the URL is not valid.
          </p>
          <button
            type="button"
            onClick={handleGoToPageOne}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Go to Page 1
          </button>
        </div>
      ) : loading ? (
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
      ) : isOutOfRangePage ? (
        <div className="mt-8 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center text-sm text-muted-foreground sm:p-12">
          <p className="text-lg font-semibold text-foreground">
            Page {urlPage} Not Found
          </p>
          <p className="mt-2">
            There are only {pagination!.totalPages}{" "}
            {pagination!.totalPages === 1 ? "page" : "pages"} of matching
            tuition listings.
          </p>
          <button
            type="button"
            onClick={handleGoToPageOne}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Go to Page 1
          </button>
        </div>
      ) : tuitions.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-border bg-card/60 p-8 text-center text-sm text-muted-foreground sm:p-12">
          <p className="text-lg font-semibold text-foreground">
            No Tuition Listings Found
          </p>
          <p className="mt-2">
            {urlSearch || hasActiveFilters
              ? "We couldn't find any approved tuition listings matching your current search or filters."
              : "No approved and active tuition listings are available right now."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Clear All Filters
              </button>
            )}
            {urlSearch && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Clear Search
              </button>
            )}
          </div>
        </div>
      ) : (
        <section aria-label="Tuition listings" className="mt-8">
          <p className="mb-4 text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {tuitions.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {pagination?.totalItems ?? tuitions.length}
            </span>{" "}
            {(pagination?.totalItems ?? tuitions.length) === 1
              ? "tuition listing"
              : "tuition listings"}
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

          {pagination && (
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
              disabled={loading}
            />
          )}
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
