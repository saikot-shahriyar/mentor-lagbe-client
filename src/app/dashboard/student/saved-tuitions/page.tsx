"use client";

import Link from "next/link";
import { BookmarkX, RefreshCw } from "lucide-react";

import { useBookmarks } from "@/hooks/use-bookmarks";
import { TuitionCard } from "@/components/home/tuition-card";
import { SkeletonCard } from "@/components/home/SkeletonCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function SavedTuitionsPage() {
  const {
    bookmarks,
    bookmarkCount,
    plan,
    limit,
    isLoading,
    error,
    refresh,
    status,
  } = useBookmarks();

  const isFree = plan === "free";
  const hasLimit = typeof limit === "number";
  const limitReached = isFree && hasLimit && bookmarkCount >= limit;
  const showInitialLoading = isLoading && status !== "ready" && bookmarks.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Saved Tuitions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your bookmarked tuition listings in one place. Review them anytime and remove the ones you no longer need.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-lg border border-border bg-card px-3 py-2 text-sm">
            <span className="font-semibold text-foreground">{bookmarkCount}</span>
            <span className="text-muted-foreground">
              {isFree && hasLimit ? ` / ${limit} Saved Tuitions` : " Saved Tuitions"}
            </span>
          </div>
          <Link
            href="/tuitions"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Browse Tuitions
          </Link>
        </div>
      </div>

      {isFree && hasLimit && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${limitReached ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200" : "border-border bg-card text-muted-foreground"}`}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-medium text-foreground">{bookmarkCount} of {limit}</span> bookmark slots used on the Free plan.
              {limitReached ? " Upgrade to Pro for unlimited saved tuitions." : ""}
            </p>
            {limitReached && (
              <Link
                href="/pricing"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                View Pro Plans
              </Link>
            )}
          </div>
        </div>
      )}

      {error && !showInitialLoading && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-destructive">Could not load saved tuitions</p>
              <p className="mt-1 text-sm text-destructive/90">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-destructive/30 bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      )}

      {showInitialLoading ? (
        <div aria-label="Loading saved tuitions" className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-4 sm:hidden">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="mt-2 h-3 w-64 max-w-full" />
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <SkeletonCard key={index}>
                <Skeleton className="h-28 w-full" />
              </SkeletonCard>
            ))}
          </div>
        </div>
      ) : bookmarks.length === 0 && !error ? (
        <div className="rounded-xl border border-dashed border-border bg-card/60 p-8 text-center sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <BookmarkX className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-foreground">No saved tuitions yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Save tuition listings you want to revisit later. Your bookmarks will appear here.
          </p>
          <Link
            href="/tuitions"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Browse Tuitions
          </Link>
        </div>
      ) : bookmarks.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {bookmarks.map((tuition) => (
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
      ) : null}
    </div>
  );
}
