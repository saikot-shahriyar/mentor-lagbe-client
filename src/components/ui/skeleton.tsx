import type { HTMLAttributes } from "react";

type SkeletonProps = HTMLAttributes<HTMLDivElement>;

/**
 * Reusable skeleton placeholder block that respects reduced-motion preferences.
 */
export function Skeleton({ className = "", ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-md bg-muted motion-safe:animate-pulse ${className}`.trim()}
      {...props}
    />
  );
}
