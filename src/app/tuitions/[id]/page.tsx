"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CircleDollarSign,
  GraduationCap,
  MapPin,
  Monitor,
  UserRound,
  Wifi,
} from "lucide-react";

import { ApiError, apiFetch } from "@/lib/api";
import type { PublicTuitionDetails } from "@/types";

function formatFee(amount: number): string {
  return `৳${amount.toLocaleString()}/mo`;
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function DetailSkeleton() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="h-5 w-32 animate-pulse rounded bg-muted" />
      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="h-56 w-full animate-pulse bg-muted sm:h-72 lg:h-96" />
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
            <div className="flex gap-2"><div className="h-7 w-24 animate-pulse rounded-full bg-muted" /><div className="h-7 w-24 animate-pulse rounded-full bg-muted" /></div>
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
            <div className="h-4 w-4/6 animate-pulse rounded bg-muted" />
          </div>
          <div className="space-y-4">
            <div className="h-40 animate-pulse rounded-xl bg-muted" />
            <div className="h-40 animate-pulse rounded-xl bg-muted" />
          </div>
        </div>
      </div>
    </main>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}

export default function TuitionDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";
  const invalidId = !id;

  const [tuition, setTuition] = useState<PublicTuitionDetails | null>(null);
  const [loading, setLoading] = useState(!invalidId);
  const [error, setError] = useState<string | null>(invalidId ? "Invalid tuition link." : null);
  const [notFoundState, setNotFoundState] = useState(false);

  useEffect(() => {
    if (invalidId) return;

    let cancelled = false;
    const run = async () => {
      try {
        const data = await apiFetch<PublicTuitionDetails>(`/api/tuitions/${encodeURIComponent(id)}`);
        if (cancelled) return;
        setTuition(data);
        setError(null);
        setNotFoundState(false);
      } catch (e) {
        if (cancelled) return;
        if (e instanceof ApiError && (e.status === 404 || e.status === 400)) {
          setNotFoundState(e.status === 404);
          setError(e.status === 400 ? "This tuition link is invalid." : "This tuition could not be found or is no longer available.");
        } else {
          setError(e instanceof Error ? e.message : "Failed to load tuition details.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [id, invalidId]);

  if (loading) return <DetailSkeleton />;

  if (error || !tuition) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-16 sm:px-6">
        <div className="w-full rounded-2xl border border-border bg-card p-8 text-center shadow-xs sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            {notFoundState ? "Not Found" : "Unable to load"}
          </p>
          <h1 className="mt-3 text-2xl font-bold text-foreground">
            {notFoundState ? "Tuition not available" : "Something went wrong"}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">{error || "Tuition details are unavailable."}</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/tuitions"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Browse Tuitions
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border px-6 text-sm font-semibold text-foreground hover:bg-muted"
            >
              Go Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const tutorName = tuition.tutor?.name || tuition.tutorName || "Tutor";
  const tutorImage = tuition.tutor?.image || null;
  const tutorBio = tuition.tutor?.bio?.trim() || "No tutor bio provided yet.";
  const location = tuition.location?.trim() || "Not specified";
  const schedule = tuition.daysPerWeek ? `${tuition.daysPerWeek} day${tuition.daysPerWeek === 1 ? "" : "s"} per week` : "Not specified";

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/tuitions"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Browse Tuitions
      </Link>

      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        {tuition.bannerImage ? (
          <div className="relative h-56 w-full bg-muted sm:h-72 lg:h-[420px]">
            <Image
              src={tuition.bannerImage}
              alt={`Banner for ${tuition.title}`}
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 100vw, 1280px"
              priority
            />
          </div>
        ) : (
          <div className="flex h-56 w-full items-center justify-center bg-muted text-muted-foreground sm:h-72 lg:h-[320px]">
            <div className="text-center">
              <BookOpen className="mx-auto h-10 w-10" aria-hidden="true" />
              <p className="mt-2 text-sm">No banner image available</p>
            </div>
          </div>
        )}

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {tuition.subject}
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                Class: {tuition.classLevel}
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {tuition.mode}
              </span>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                Approved
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{tuition.title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">Posted on {formatDate(tuition.createdAt)}</p>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <InfoRow icon={BookOpen} label="Subject" value={tuition.subject} />
              <InfoRow icon={GraduationCap} label="Class Level" value={tuition.classLevel} />
              <InfoRow icon={tuition.mode === "Online" ? Wifi : Monitor} label="Mode" value={tuition.mode} />
              <InfoRow icon={MapPin} label="Location" value={location} />
              <InfoRow icon={CalendarDays} label="Schedule" value={schedule} />
              <InfoRow icon={CircleDollarSign} label="Monthly Fee" value={formatFee(tuition.monthlyFee)} />
            </div>

            <div className="mt-8 border-t border-border pt-8">
              <h2 className="text-xl font-semibold text-foreground">About this tuition</h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base">
                {tuition.description?.trim() || "No description provided."}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-background/60 p-5">
              <p className="text-sm font-semibold text-foreground">Tuition Summary</p>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Monthly Fee</dt>
                  <dd className="font-semibold text-foreground">{formatFee(tuition.monthlyFee)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Days / Week</dt>
                  <dd className="font-medium text-foreground">{tuition.daysPerWeek ?? "—"}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Mode</dt>
                  <dd className="font-medium text-foreground">{tuition.mode}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">Location</dt>
                  <dd className="text-right font-medium text-foreground">{location}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-border bg-background/60 p-5">
              <p className="text-sm font-semibold text-foreground">Tutor</p>
              <div className="mt-4 flex items-center gap-4">
                {tutorImage ? (
                  <Image
                    src={tutorImage}
                    alt={tutorName}
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-full border border-border object-cover"
                  />
                ) : (
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
                    <UserRound className="h-6 w-6" aria-hidden="true" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{tutorName}</p>
                  <p className="text-xs text-muted-foreground">Tuition Tutor</p>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">About the tutor</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{tutorBio}</p>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Application submission will be available in the next step (student apply flow).
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
