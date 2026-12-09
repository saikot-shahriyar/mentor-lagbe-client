"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  GraduationCap,
  Loader2,
  MapPin,
  Monitor,
  UserRound,
  Wifi,
} from "lucide-react";

import { ApiError, apiFetch, apiFetchAuth } from "@/lib/api";
import { useAuthSession } from "@/hooks/use-auth-session";
import { BookmarkButton } from "@/components/tuitions/bookmark-button";
import type { Application, PublicTuitionDetails } from "@/types";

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

type ApplyFormErrors = {
  studentPhone?: string;
  preferredSchedule?: string;
  studentNote?: string;
  form?: string;
};

function validateApplyForm(values: { studentPhone: string; preferredSchedule: string; studentNote: string }): ApplyFormErrors {
  const errors: ApplyFormErrors = {};
  const phone = values.studentPhone.trim();
  const schedule = values.preferredSchedule.trim();
  const note = values.studentNote.trim();

  if (!phone) errors.studentPhone = "Phone number is required.";
  else if (phone.length < 6 || phone.length > 30) errors.studentPhone = "Phone number must be 6 to 30 characters.";
  else if (!/^[0-9+()\-\s]+$/.test(phone)) errors.studentPhone = "Phone number contains invalid characters.";

  if (!schedule) errors.preferredSchedule = "Preferred schedule is required.";
  else if (schedule.length < 3) errors.preferredSchedule = "Preferred schedule is too short.";
  else if (schedule.length > 200) errors.preferredSchedule = "Preferred schedule must be 200 characters or less.";

  if (note.length > 1000) errors.studentNote = "Learning note must be 1000 characters or less.";
  return errors;
}

export default function TuitionDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";
  const invalidId = !id;

  const { user, status: authStatus } = useAuthSession();

  const [tuition, setTuition] = useState<PublicTuitionDetails | null>(null);
  const [loading, setLoading] = useState(!invalidId);
  const [error, setError] = useState<string | null>(invalidId ? "Invalid tuition link." : null);
  const [notFoundState, setNotFoundState] = useState(false);

  const [studentPhone, setStudentPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [preferredSchedule, setPreferredSchedule] = useState("");
  const [studentNote, setStudentNote] = useState("");
  const [formErrors, setFormErrors] = useState<ApplyFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedApplication, setSubmittedApplication] = useState<Application | null>(null);
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  const profilePhone =
    authStatus === "authenticated" && user?.role === "student" && typeof user.phone === "string"
      ? user.phone.trim()
      : "";
  const effectiveStudentPhone = !phoneTouched ? (studentPhone || profilePhone) : studentPhone;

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

  const handleApplySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting || submittedApplication || alreadyApplied) return;

    const values = { studentPhone: effectiveStudentPhone, preferredSchedule, studentNote };
    const errors = validateApplyForm(values);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    if (authStatus !== "authenticated" || !user || user.role !== "student") {
      toast.error("Please sign in as a student to apply.");
      return;
    }

    setSubmitting(true);
    setFormErrors({});
    try {
      const application = await apiFetchAuth<Application>("/api/applications", {
        method: "POST",
        body: {
          tuitionId: id,
          studentPhone: values.studentPhone.trim(),
          preferredSchedule: values.preferredSchedule.trim(),
          studentNote: values.studentNote.trim(),
        },
      });
      setSubmittedApplication(application);
      toast.success("Application submitted successfully.");
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 400) {
          setFormErrors({ form: err.message || "Invalid application data." });
          toast.error(err.message || "Invalid application data.");
        } else if (err.status === 401) {
          setFormErrors({ form: "Your session has expired. Please sign in again." });
          toast.error("Please sign in again to continue.");
        } else if (err.status === 403) {
          setFormErrors({ form: "Only student accounts can apply for tuition." });
          toast.error("Only students can apply for tuition.");
        } else if (err.status === 404) {
          setFormErrors({ form: "This tuition is unavailable or no longer accepting applications." });
          toast.error("This tuition is unavailable.");
        } else if (err.status === 409) {
          setAlreadyApplied(true);
          setFormErrors({ form: "You have already applied for this tuition." });
          toast.error("You have already applied for this tuition.");
        } else {
          setFormErrors({ form: "Something went wrong. Please try again." });
          toast.error("Failed to submit application. Please try again.");
        }
      } else {
        setFormErrors({ form: "Something went wrong. Please try again." });
        toast.error("Failed to submit application. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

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
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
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
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <BookmarkButton tuitionId={tuition._id} showLabel className="sm:self-start" />
              </div>
            </div>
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

            <div className="rounded-xl border border-border bg-background/60 p-5">
              <p className="text-sm font-semibold text-foreground">Apply for this tuition</p>
              <p className="mt-1 text-sm text-muted-foreground">Send your details to the tutor for review.</p>

              <div className="mt-4">
                {authStatus === "loading" ? (
                  <div className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
                    Checking your account...
                  </div>
                ) : authStatus === "unauthenticated" ? (
                  <div className="rounded-lg border border-border bg-muted/40 p-4">
                    <p className="text-sm text-foreground">Please sign in as a student to apply for this tuition.</p>
                    <Link
                      href="/sign-in"
                      className="mt-3 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                      Sign In
                    </Link>
                  </div>
                ) : user?.role === "tutor" ? (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
                    Tutors cannot apply for tuition listings.
                  </div>
                ) : user?.role === "admin" ? (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
                    Administrators cannot apply for tuition listings.
                  </div>
                ) : submittedApplication || alreadyApplied ? (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                          {alreadyApplied ? "Already applied" : "Application submitted"}
                        </p>
                        <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-300">
                          {alreadyApplied
                            ? "You have already applied for this tuition."
                            : "Your application was submitted successfully. Current status: Pending."}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleApplySubmit} className="space-y-4">
                    {formErrors.form && (
                      <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                        {formErrors.form}
                      </div>
                    )}

                    <div>
                      <label htmlFor="studentPhone" className="mb-1.5 block text-sm font-medium text-foreground">
                        Phone Number <span className="text-destructive">*</span>
                      </label>
                      <input
                        id="studentPhone"
                        name="studentPhone"
                        type="tel"
                        value={effectiveStudentPhone}
                        onChange={(e) => {
                          setPhoneTouched(true);
                          setStudentPhone(e.target.value);
                        }}
                        placeholder="e.g. +8801XXXXXXXXX"
                        autoComplete="tel"
                        required
                        className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      {formErrors.studentPhone && <p className="mt-1.5 text-xs text-destructive">{formErrors.studentPhone}</p>}
                    </div>

                    <div>
                      <label htmlFor="preferredSchedule" className="mb-1.5 block text-sm font-medium text-foreground">
                        Preferred Schedule <span className="text-destructive">*</span>
                      </label>
                      <textarea
                        id="preferredSchedule"
                        name="preferredSchedule"
                        value={preferredSchedule}
                        onChange={(e) => setPreferredSchedule(e.target.value)}
                        placeholder="e.g. Saturday, Monday & Wednesday — 5:00 PM"
                        required
                        rows={3}
                        className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      {formErrors.preferredSchedule && <p className="mt-1.5 text-xs text-destructive">{formErrors.preferredSchedule}</p>}
                    </div>

                    <div>
                      <label htmlFor="studentNote" className="mb-1.5 block text-sm font-medium text-foreground">
                        Learning Note <span className="text-muted-foreground">(optional)</span>
                      </label>
                      <textarea
                        id="studentNote"
                        name="studentNote"
                        value={studentNote}
                        onChange={(e) => setStudentNote(e.target.value)}
                        placeholder="Tell the tutor about your learning goals or requirements."
                        rows={4}
                        className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                      {formErrors.studentNote && <p className="mt-1.5 text-xs text-destructive">{formErrors.studentNote}</p>}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          Submitting...
                        </>
                      ) : (
                        "Submit Application"
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
