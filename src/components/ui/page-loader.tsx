interface PageLoaderProps {
  label?: string;
  fullScreen?: boolean;
  className?: string;
}

/**
 * Accessible, minimal spinner loader for page-level and section-level loading states.
 */
export function PageLoader({
  label = "Loading...",
  fullScreen = false,
  className = "",
}: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`flex flex-col items-center justify-center gap-3 px-4 text-center ${
        fullScreen ? "min-h-screen" : "min-h-[60vh]"
      } ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className="h-9 w-9 rounded-full border-3 border-primary/20 border-t-primary motion-safe:animate-spin"
      />
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <span className="sr-only">{label}</span>
    </div>
  );
}
