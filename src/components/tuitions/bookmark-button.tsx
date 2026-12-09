"use client";

import { Bookmark, Loader2 } from "lucide-react";

import { useBookmarks } from "@/hooks/use-bookmarks";

type BookmarkButtonProps = {
  tuitionId: string;
  className?: string;
  size?: "sm" | "md";
  showLabel?: boolean;
  stopPropagation?: boolean;
};

export function BookmarkButton({
  tuitionId,
  className = "",
  size = "md",
  showLabel = false,
  stopPropagation = true,
}: BookmarkButtonProps) {
  const {
    authStatus,
    isStudent,
    isAuthenticated,
    isBookmarked,
    isPending,
    toggleBookmark,
    requestSignIn,
  } = useBookmarks();

  const bookmarked = isBookmarked(tuitionId);
  const pending = isPending(tuitionId);

  // Tutors/admins should not see bookmark actions.
  if (isAuthenticated && !isStudent) return null;

  const label = bookmarked ? "Remove bookmark" : "Save tuition";
  const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const baseSize = size === "sm" ? "h-9 w-9" : "h-10 w-10";

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={bookmarked}
      title={label}
      disabled={pending || authStatus === "loading"}
      onClick={(e) => {
        if (stopPropagation) {
          e.preventDefault();
          e.stopPropagation();
        }
        if (pending || authStatus === "loading") return;
        if (!isAuthenticated) {
          requestSignIn();
          return;
        }
        void toggleBookmark(tuitionId);
      }}
      className={[
        "inline-flex shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
        showLabel ? "h-10 gap-2 px-3 text-sm font-medium" : baseSize,
        bookmarked
          ? "border-primary/30 bg-primary/10 text-primary hover:bg-primary/15"
          : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
        className,
      ].join(" ")}
    >
      {pending ? (
        <Loader2 className={`${iconSize} animate-spin`} aria-hidden="true" />
      ) : (
        <Bookmark
          className={iconSize}
          aria-hidden="true"
          fill={bookmarked ? "currentColor" : "none"}
        />
      )}
      {showLabel ? <span>{bookmarked ? "Saved" : "Save"}</span> : null}
    </button>
  );
}
