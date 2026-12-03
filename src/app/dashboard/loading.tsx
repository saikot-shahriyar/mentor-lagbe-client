import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading dashboard"
      className="flex min-h-[calc(100vh-4rem)] w-full bg-background"
    >
      <span className="sr-only">Loading dashboard...</span>

      {/* Sidebar Skeleton (Desktop) */}
      <aside
        aria-hidden="true"
        className="hidden w-64 shrink-0 flex-col justify-between border-r border-border bg-card p-5 lg:flex"
      >
        <div className="space-y-6">
          {/* User Profile Summary Placeholder */}
          <div className="flex items-center gap-3 rounded-xl border border-border bg-background/60 p-3">
            <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-14 rounded-full" />
            </div>
          </div>

          {/* Navigation Links Placeholder */}
          <div className="space-y-2">
            <Skeleton className="h-9 w-full rounded-lg" />
            <Skeleton className="h-9 w-full rounded-lg" />
            <Skeleton className="h-9 w-full rounded-lg" />
            <Skeleton className="h-9 w-full rounded-lg" />
            <Skeleton className="h-9 w-5/6 rounded-lg" />
          </div>
        </div>

        <Skeleton className="h-9 w-full rounded-lg" />
      </aside>

      {/* Main Dashboard Content Skeleton */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Dashboard Topbar Placeholder */}
        <div
          aria-hidden="true"
          className="flex h-16 items-center justify-between border-b border-border bg-card px-4 sm:px-6 lg:px-8"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-lg lg:hidden" />
            <Skeleton className="h-5 w-36" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
        </div>

        {/* Page Body Placeholder */}
        <div
          aria-hidden="true"
          className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8"
        >
          {/* Page Header */}
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>

          {/* Overview Stat Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="rounded-xl border border-border bg-card p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-8 rounded-lg" />
                </div>
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-3 w-32" />
              </div>
            ))}
          </div>

          {/* Main Table / List Section */}
          <div className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-9 w-32 rounded-lg" />
            </div>
            <div className="space-y-3 pt-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-4 border-b border-border pb-3 last:border-b-0 last:pb-0"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Skeleton className="h-10 w-10 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <Skeleton className="h-4 w-48 max-w-full" />
                      <Skeleton className="h-3 w-32 max-w-full" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
