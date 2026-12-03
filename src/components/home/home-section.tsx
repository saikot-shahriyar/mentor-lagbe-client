import type { ReactNode } from "react";

interface HomeSectionProps {
  id: string;
  headingId: string;
  variant?: "default" | "muted";
  className?: string;
  children: ReactNode;
}

/**
 * Consistent section wrapper for all Home Page bands.
 */
export function HomeSection({
  id,
  headingId,
  variant = "default",
  className = "",
  children,
}: HomeSectionProps) {
  const surfaceClass =
    variant === "muted"
      ? "border-y border-border/70 bg-muted/40"
      : "bg-background";

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`${surfaceClass} py-14 sm:py-16 lg:py-20 ${className}`.trim()}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

interface SectionHeaderProps {
  headingId: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  action?: ReactNode;
}

/**
 * Shared heading block for Home Page sections.
 */
export function SectionHeader({
  headingId,
  eyebrow,
  title,
  description,
  align = "center",
  action,
}: SectionHeaderProps) {
  const isCentered = align === "center";

  return (
    <div
      className={
        isCentered
          ? "mx-auto max-w-2xl text-center"
          : "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      }
    >
      <div className={isCentered ? "space-y-3" : "max-w-2xl space-y-2.5"}>
        {eyebrow && (
          <p className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
            {eyebrow}
          </p>
        )}
        <h2
          id={headingId}
          className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
        >
          {title}
        </h2>
        {description && (
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
      </div>

      {!isCentered && action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
