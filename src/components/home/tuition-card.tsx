import Image from "next/image";
import Link from "next/link";

import { BookmarkButton } from "@/components/tuitions/bookmark-button";

export interface TuitionCardProps {
  id: string;
  title: string;
  subject: string;
  classLevel: string;
  mode: "Online" | "Offline";
  monthlyFee: number;
  tutorName: string;
  bannerImage?: string;
  location?: string;
}

/**
 * Reusable card displaying a single tuition listing.
 */
export function TuitionCard({
  id,
  title,
  subject,
  classLevel,
  mode,
  monthlyFee,
  tutorName,
  bannerImage,
  location,
}: TuitionCardProps) {
  const bannerSrc = bannerImage ? bannerImage : undefined;

  return (
    <div className="group flex h-full flex-col rounded-xl border border-border bg-card p-6 shadow-xs transition-shadow hover:shadow-lg sm:p-8">
      {bannerSrc ? (
        <div className="relative h-40 w-full overflow-hidden rounded-lg">
          <Image
            src={bannerSrc}
            alt={`Banner for ${title}`}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 33vw"
          />
        </div>
      ) : (
        <div className="flex h-40 items-center justify-center rounded-lg bg-muted text-sm text-muted-foreground">
          No image available
        </div>
      )}

      <div className="mt-4 flex flex-1 flex-col space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-wrap gap-2">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              {subject}
            </span>
            <span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              Class Level: {classLevel}
            </span>
            <span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              Mode: {mode}
            </span>
          </div>
          <BookmarkButton tuitionId={id} size="sm" className="mt-0.5" />
        </div>

        <h3 className="text-xl font-bold">{title}</h3>
        {location && <p className="text-sm text-muted-foreground">{location}</p>}
        <p className="text-sm text-muted-foreground">Tutor: {tutorName}</p>
        <p className="text-sm font-semibold">Monthly Fee: ৳{monthlyFee.toLocaleString()}/mo</p>

        <Link
          href={`/tuitions/${id}`}
          className="mt-auto inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
