import Image from "next/image";
import Link from "next/link";

export interface TuitionCardProps {
  id: string;
  title: string;
  subject: string;
  classLevel: string;
  mode: "Online" | "Offline";
  monthlyFee: number;
  tutorName: string;
  bannerImage?: string;
}

/**
 * Reusable card displaying a single tuition listing.
 *
 * Layout: equal-height card (h-64), consistent width, responsive grid.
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
}: TuitionCardProps) {
  const bannerSrc = bannerImage ? bannerImage : undefined;

  return (
    <div className="bg-card rounded-xl border border-border p-6 shadow-xs sm:p-8 lg:p-10 h-64 relative">
      {/* Header information */}
      <div className="flex flex-col space-y-3">
        <h3 className="text-xl font-bold">{title}</h3>
        <p className="text-sm text-muted-foreground">{subject}</p>
        <p className="text-sm text-muted-foreground">Class Level: {classLevel}</p>
        <p className="text-sm text-muted-foreground">Mode: {mode}</p>
        <p className="text-sm text-muted-foreground mt-4">Monthly Fee: ${monthlyFee}/mo</p>

        {/* Tutor details */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-medium text-base">Tutor:</span>
            <div className="flex items-center gap-2">
              <Link
                href={`/tuitions/${id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:text-primary-foreground"
              >
                View Details
              </Link>
              <span className="text-xs text-muted-foreground">{tutorName}</span>
            </div>
          </div>
        </div>

        {/* Banner image */}
        {bannerSrc ? (
          <Image
            src={bannerSrc}
            alt={`Banner for ${title}`}
            width={1200}
            height={800}
            className="w-full h-auto rounded-xl shadow-lg"
          />
        ) : (
          <div className="flex h-16 items-center justify-center rounded-xl bg-muted text-sm text-muted-foreground">
            No image available
          </div>
        )}
      </div>
    </div>
  );
}
