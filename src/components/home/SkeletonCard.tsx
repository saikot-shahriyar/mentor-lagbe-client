import { Skeleton } from "@/components/ui/skeleton";

interface Props {
  children?: React.ReactNode;
}

/**
 * Placeholder card while data is being fetched.
 *
 * Each item gets its own rounded, dashed border card with a pulsing animation,
 * matching the visual weight of the real TuitionCard.
 */
export function SkeletonCard({ children }: Props) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center relative overflow-hidden animate-pulse">
      {children}
    </div>
  );
}
