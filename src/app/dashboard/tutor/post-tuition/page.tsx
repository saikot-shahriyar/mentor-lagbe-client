"use client";

import Link from "next/link";
import { type ChangeEvent, type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, ImagePlus, Loader2, Sparkles, Upload, X } from "lucide-react";
import { toast } from "sonner";

import { ApiError, apiFetchAuth } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import type { TuitionMode } from "@/types";

interface TutorOverview {
  totalTuitionsPosted: number;
  activeApprovedTuitions: number;
  totalApplicantsReceived: number;
  currentPlan: "free" | "pro" | string;
}

interface CreateTuitionPayload {
  title: string;
  subject: string;
  classLevel: string;
  mode: TuitionMode;
  location: string;
  monthlyFee: number;
  daysPerWeek: number;
  description: string;
  bannerImage: string;
}

type FormErrors = Partial<Record<keyof CreateTuitionPayload | "bannerImageFile", string>>;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const ALLOWED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
const FREE_TUITION_LIMIT = 2;

const SUBJECT_OPTIONS = [
  "Mathematics",
  "English",
  "Physics",
  "Chemistry",
  "Biology",
  "Higher Mathematics",
  "ICT",
  "Bangla",
  "Accounting",
  "Economics",
  "Business Studies",
  "General Science",
];

const CLASS_LEVEL_OPTIONS = [
  "Class 1-5",
  "Class 6-8",
  "Class 9-10 (SSC)",
  "Class 11-12 (HSC)",
  "Admission Test",
  "University",
  "English Medium (O/A Level)",
];

const initialForm: CreateTuitionPayload = {
  title: "",
  subject: "",
  classLevel: "",
  mode: "Online",
  location: "",
  monthlyFee: 0,
  daysPerWeek: 3,
  description: "",
  bannerImage: "",
};

function formatPlan(plan: string | undefined): "Free" | "Pro" {
  return (plan || "free").toLowerCase() === "pro" ? "Pro" : "Free";
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError || error instanceof Error) return error.message || fallback;
  return fallback;
}

function validateImageFile(file: File | null): string | undefined {
  if (!file) return "Banner image is required.";
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Invalid image type. Allowed types: JPG, JPEG, PNG, WEBP, GIF.";
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return "Image size must be between 1 byte and 5MB.";
  }
  return undefined;
}

function validateForm(values: CreateTuitionPayload, file: File | null): FormErrors {
  const errors: FormErrors = {};
  const title = values.title.trim();
  const subject = values.subject.trim();
  const classLevel = values.classLevel.trim();
  const location = values.location.trim();
  const description = values.description.trim();

  if (!title) errors.title = "Title is required.";
  else if (title.length < 3) errors.title = "Title must be at least 3 characters.";
  else if (title.length > 120) errors.title = "Title must be 120 characters or less.";

  if (!subject) errors.subject = "Subject is required.";
  else if (subject.length < 2) errors.subject = "Subject must be at least 2 characters.";
  else if (subject.length > 80) errors.subject = "Subject must be 80 characters or less.";

  if (!classLevel) errors.classLevel = "Class level is required.";
  else if (classLevel.length > 80) errors.classLevel = "Class level must be 80 characters or less.";

  if (values.mode !== "Online" && values.mode !== "Offline") {
    errors.mode = "Mode must be Online or Offline.";
  }

  if (!location) errors.location = "Location is required.";
  else if (location.length < 2) errors.location = "Location must be at least 2 characters.";
  else if (location.length > 120) errors.location = "Location must be 120 characters or less.";

  if (!Number.isFinite(values.monthlyFee) || values.monthlyFee <= 0) {
    errors.monthlyFee = "Monthly fee must be a positive number.";
  } else if (values.monthlyFee > 1000000) {
    errors.monthlyFee = "Monthly fee is too large.";
  }

  if (!Number.isFinite(values.daysPerWeek) || !Number.isInteger(values.daysPerWeek)) {
    errors.daysPerWeek = "Days per week must be a whole number.";
  } else if (values.daysPerWeek < 1 || values.daysPerWeek > 7) {
    errors.daysPerWeek = "Days per week must be between 1 and 7.";
  }

  if (!description) errors.description = "Description is required.";
  else if (description.length < 10) errors.description = "Description must be at least 10 characters.";
  else if (description.length > 3000) errors.description = "Description must be 3000 characters or less.";

  const imageError = validateImageFile(file);
  if (imageError) errors.bannerImageFile = imageError;

  return errors;
}

function FieldLabel({ htmlFor, children, required }: { htmlFor: string; children: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-foreground">
      {children}
      {required ? <span className="ml-1 text-destructive">*</span> : null}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-destructive">{message}</p>;
}

const inputClassName =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";
const textareaClassName =
  "min-h-32 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";

export default function TutorPostTuitionPage() {
  const [overview, setOverview] = useState<TutorOverview | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  const [form, setForm] = useState<CreateTuitionPayload>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitStage, setSubmitStage] = useState<"idle" | "uploading" | "creating">("idle");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        const data = await apiFetchAuth<TutorOverview>("/api/tutor/me/overview");
        if (mounted) {
          setOverview(data);
          setOverviewError(null);
        }
      } catch (error) {
        if (mounted) {
          setOverviewError(getErrorMessage(error, "Failed to load your tutor plan details."));
        }
      } finally {
        if (mounted) setOverviewLoading(false);
      }
    };
    void run();
    return () => {
      mounted = false;
    };
  }, []);

  const refreshOverview = async () => {
    try {
      const data = await apiFetchAuth<TutorOverview>("/api/tutor/me/overview");
      setOverview(data);
      setOverviewError(null);
    } catch (error) {
      setOverviewError(getErrorMessage(error, "Failed to refresh your tutor plan details."));
    } finally {
      setOverviewLoading(false);
    }
  };

  const plan = formatPlan(overview?.currentPlan);
  const postedCount = overview?.totalTuitionsPosted ?? 0;
  const isFreeLimitReached = plan === "Free" && postedCount >= FREE_TUITION_LIMIT;
  const remainingPosts = plan === "Pro" ? null : Math.max(0, FREE_TUITION_LIMIT - postedCount);

  const planHint = useMemo(() => {
    if (plan === "Pro") return "Pro plan active. You can post unlimited tuitions.";
    if (isFreeLimitReached) return "Free plan limit reached. Upgrade to Pro to post more tuitions.";
    return `Free plan: ${remainingPosts} of ${FREE_TUITION_LIMIT} posting slot${remainingPosts === 1 ? "" : "s"} remaining.`;
  }, [plan, isFreeLimitReached, remainingPosts]);

  const setField = <K extends keyof CreateTuitionPayload>(key: K, value: CreateTuitionPayload[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setErrors((prev) => {
      if (!prev.bannerImageFile) return prev;
      const next = { ...prev };
      delete next.bannerImageFile;
      return next;
    });

    if (!file) return;

    const imageError = validateImageFile(file);
    if (imageError) {
      setSelectedImage(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setErrors((prev) => ({ ...prev, bannerImageFile: imageError }));
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedImage(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setErrors((prev) => {
      if (!prev.bannerImageFile) return prev;
      const next = { ...prev };
      delete next.bannerImageFile;
      return next;
    });
  };

  const resetForm = () => {
    setForm(initialForm);
    setErrors({});
    clearImage();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setSuccessMessage(null);

    if (isFreeLimitReached) {
      toast.error("Free plan limit reached. Upgrade to Pro to post more tuitions.");
      return;
    }

    const nextErrors = validateForm(form, selectedImage);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    if (!selectedImage) {
      setErrors((prev) => ({ ...prev, bannerImageFile: "Banner image is required." }));
      return;
    }

    setSubmitting(true);
    try {
      setSubmitStage("uploading");
      const imageForm = new FormData();
      imageForm.append("image", selectedImage);
      const uploadResult = await apiFetchAuth<{ imageUrl: string }>("/api/tuitions/upload-image", {
        method: "POST",
        body: imageForm,
      });

      const imageUrl = uploadResult?.imageUrl?.trim();
      if (!imageUrl) {
        throw new ApiError("Image upload failed: missing image URL.", 500);
      }

      setSubmitStage("creating");
      const payload: CreateTuitionPayload = {
        title: form.title.trim(),
        subject: form.subject.trim(),
        classLevel: form.classLevel.trim(),
        mode: form.mode,
        location: form.location.trim(),
        monthlyFee: Number(form.monthlyFee),
        daysPerWeek: Number(form.daysPerWeek),
        description: form.description.trim(),
        bannerImage: imageUrl,
      };

      await apiFetchAuth("/api/tuitions", {
        method: "POST",
        body: payload,
      });

      toast.success("Tuition submitted for admin approval.");
      setSuccessMessage("Your tuition was submitted successfully and is now pending admin approval.");
      setForm(initialForm);
      setErrors({});
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setSelectedImage(null);
      setPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      await refreshOverview();
    } catch (error) {
      const message = getErrorMessage(error, "Failed to create tuition. Please try again.");
      toast.error(message);
      if (error instanceof ApiError && error.status === 403) {
        // Refresh plan/count so the UI reflects server-side restriction.
        await refreshOverview();
      }
    } finally {
      setSubmitting(false);
      setSubmitStage("idle");
    }
  };

  const submitLabel = submitting
    ? submitStage === "uploading"
      ? "Uploading image..."
      : "Submitting tuition..."
    : "Post Tuition";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Post a New Tuition</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a tuition listing and connect with students looking for your expertise.
        </p>
      </div>

      {overviewError && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {overviewError}
        </div>
      )}

      {successMessage && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{successMessage}</p>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-foreground">Tuition Details</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Fill in the details below. Your listing will be reviewed by an admin before it becomes public.
              </p>
            </div>
            <span className="hidden rounded-full border border-border bg-muted px-2.5 py-1 text-xs text-muted-foreground sm:inline-flex">
              <span className="mr-1 text-destructive">*</span> Required
            </span>
          </div>

          {isFreeLimitReached && (
            <div className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  You&apos;ve reached the Free plan limit of {FREE_TUITION_LIMIT} tuition posts. Upgrade to Pro to post unlimited tuitions.
                </p>
              </div>
              <Link
                href="/pricing"
                className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Upgrade to Pro
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <FieldLabel htmlFor="title" required>Title</FieldLabel>
                <input
                  id="title"
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={(e) => setField("title", e.target.value)}
                  placeholder="e.g. Experienced Math Tutor for Class 9-10"
                  className={inputClassName}
                  maxLength={120}
                  disabled={submitting}
                  aria-invalid={!!errors.title}
                  aria-describedby={errors.title ? "title-error" : undefined}
                  required
                />
                <div id="title-error"><FieldError message={errors.title} /></div>
              </div>

              <div>
                <FieldLabel htmlFor="subject" required>Subject</FieldLabel>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  list="subject-options"
                  value={form.subject}
                  onChange={(e) => setField("subject", e.target.value)}
                  placeholder="e.g. Mathematics"
                  className={inputClassName}
                  maxLength={80}
                  disabled={submitting}
                  aria-invalid={!!errors.subject}
                  aria-describedby={errors.subject ? "subject-error" : undefined}
                  required
                />
                <datalist id="subject-options">
                  {SUBJECT_OPTIONS.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
                <div id="subject-error"><FieldError message={errors.subject} /></div>
              </div>

              <div>
                <FieldLabel htmlFor="classLevel" required>Class Level</FieldLabel>
                <input
                  id="classLevel"
                  name="classLevel"
                  type="text"
                  list="class-level-options"
                  value={form.classLevel}
                  onChange={(e) => setField("classLevel", e.target.value)}
                  placeholder="e.g. Class 9-10 (SSC)"
                  className={inputClassName}
                  maxLength={80}
                  disabled={submitting}
                  aria-invalid={!!errors.classLevel}
                  aria-describedby={errors.classLevel ? "classLevel-error" : undefined}
                  required
                />
                <datalist id="class-level-options">
                  {CLASS_LEVEL_OPTIONS.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
                <div id="classLevel-error"><FieldError message={errors.classLevel} /></div>
              </div>

              <div>
                <FieldLabel htmlFor="mode" required>Mode</FieldLabel>
                <select
                  id="mode"
                  name="mode"
                  value={form.mode}
                  onChange={(e) => setField("mode", e.target.value as TuitionMode)}
                  className={inputClassName}
                  disabled={submitting}
                  aria-invalid={!!errors.mode}
                  aria-describedby={errors.mode ? "mode-error" : undefined}
                  required
                >
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                </select>
                <div id="mode-error"><FieldError message={errors.mode} /></div>
              </div>

              <div>
                <FieldLabel htmlFor="location" required>Location</FieldLabel>
                <input
                  id="location"
                  name="location"
                  type="text"
                  value={form.location}
                  onChange={(e) => setField("location", e.target.value)}
                  placeholder={form.mode === "Online" ? "e.g. Online (Zoom/Google Meet)" : "e.g. Dhanmondi, Dhaka"}
                  className={inputClassName}
                  maxLength={120}
                  disabled={submitting}
                  aria-invalid={!!errors.location}
                  aria-describedby={errors.location ? "location-error" : undefined}
                  required
                />
                <div id="location-error"><FieldError message={errors.location} /></div>
              </div>

              <div>
                <FieldLabel htmlFor="monthlyFee" required>Monthly Fee (BDT)</FieldLabel>
                <input
                  id="monthlyFee"
                  name="monthlyFee"
                  type="number"
                  min={1}
                  step="1"
                  inputMode="numeric"
                  value={form.monthlyFee === 0 ? "" : form.monthlyFee}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setField("monthlyFee", raw === "" ? 0 : Number(raw));
                  }}
                  placeholder="e.g. 5000"
                  className={inputClassName}
                  disabled={submitting}
                  aria-invalid={!!errors.monthlyFee}
                  aria-describedby={errors.monthlyFee ? "monthlyFee-error" : undefined}
                  required
                />
                <div id="monthlyFee-error"><FieldError message={errors.monthlyFee} /></div>
              </div>

              <div>
                <FieldLabel htmlFor="daysPerWeek" required>Days Per Week</FieldLabel>
                <input
                  id="daysPerWeek"
                  name="daysPerWeek"
                  type="number"
                  min={1}
                  max={7}
                  step="1"
                  inputMode="numeric"
                  value={form.daysPerWeek}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setField("daysPerWeek", raw === "" ? 0 : Number(raw));
                  }}
                  placeholder="1-7"
                  className={inputClassName}
                  disabled={submitting}
                  aria-invalid={!!errors.daysPerWeek}
                  aria-describedby={errors.daysPerWeek ? "daysPerWeek-error" : undefined}
                  required
                />
                <div id="daysPerWeek-error"><FieldError message={errors.daysPerWeek} /></div>
              </div>

              <div className="md:col-span-2">
                <FieldLabel htmlFor="description" required>Description</FieldLabel>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  placeholder="Describe your teaching approach, experience, topics covered, and what students can expect..."
                  className={textareaClassName}
                  maxLength={3000}
                  disabled={submitting}
                  aria-invalid={!!errors.description}
                  aria-describedby={errors.description ? "description-error" : undefined}
                  required
                />
                <div className="mt-1.5 flex items-start justify-between gap-3">
                  <div id="description-error"><FieldError message={errors.description} /></div>
                  <p className="ml-auto text-xs text-muted-foreground">{form.description.trim().length}/3000</p>
                </div>
              </div>

              <div className="md:col-span-2">
                <FieldLabel htmlFor="bannerImage" required>Banner Image</FieldLabel>
                <div className="rounded-xl border border-dashed border-border bg-background/50 p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div className="flex h-40 w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40 sm:w-64 sm:shrink-0">
                      {previewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={previewUrl} alt="Tuition banner preview" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center gap-2 px-4 text-center text-muted-foreground">
                          <ImagePlus className="h-8 w-8" aria-hidden="true" />
                          <p className="text-xs">No image selected</p>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-3">
                      <p className="text-sm text-muted-foreground">
                        Upload a clear banner image for your tuition listing. Accepted formats: JPG, PNG, WEBP, GIF. Max size: 5MB.
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <label
                          htmlFor="bannerImage"
                          className={`inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted ${submitting ? "pointer-events-none opacity-60" : ""}`}
                        >
                          <Upload className="h-4 w-4" aria-hidden="true" />
                          {selectedImage ? "Replace Image" : "Choose Image"}
                        </label>
                        {selectedImage && (
                          <button
                            type="button"
                            onClick={clearImage}
                            disabled={submitting}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        ref={fileInputRef}
                        id="bannerImage"
                        name="bannerImage"
                        type="file"
                        accept={ALLOWED_IMAGE_EXTENSIONS.join(",")}
                        onChange={handleImageChange}
                        className="sr-only"
                        disabled={submitting}
                        aria-invalid={!!errors.bannerImageFile}
                        aria-describedby={errors.bannerImageFile ? "bannerImage-error" : "bannerImage-help"}
                      />
                      {selectedImage ? (
                        <p className="truncate text-xs text-muted-foreground">
                          Selected: <span className="font-medium text-foreground">{selectedImage.name}</span> ({(selectedImage.size / 1024 / 1024).toFixed(2)} MB)
                        </p>
                      ) : (
                        <p id="bannerImage-help" className="text-xs text-muted-foreground">A banner image is required before submitting.</p>
                      )}
                      <div id="bannerImage-error"><FieldError message={errors.bannerImageFile} /></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                By posting, your tuition will be submitted as <span className="font-medium text-foreground">pending</span> until admin approval.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={submitting}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Clear Form
                </button>
                <button
                  type="submit"
                  disabled={submitting || overviewLoading || isFreeLimitReached}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                  {submitLabel}
                </button>
              </div>
            </div>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Posting Plan</h2>
                <p className="text-xs text-muted-foreground">Your current tutor plan status</p>
              </div>
            </div>

            {overviewLoading ? (
              <div className="mt-4 space-y-3">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-36" />
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Current plan</span>
                  <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${plan === "Pro" ? "border-primary/20 bg-primary/10 text-primary" : "border-border bg-muted text-foreground"}`}>
                    {plan}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Tuitions posted</span>
                  <span className="font-medium text-foreground">{postedCount}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Free plan limit</span>
                  <span className="font-medium text-foreground">{plan === "Pro" ? "Unlimited" : `${FREE_TUITION_LIMIT} tuitions`}</span>
                </div>
                {plan === "Free" && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Remaining slots</span>
                    <span className={`font-medium ${remainingPosts === 0 ? "text-destructive" : "text-foreground"}`}>{remainingPosts}</span>
                  </div>
                )}
                <p className="rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">{planHint}</p>
                {plan === "Free" && (
                  <Link
                    href="/pricing"
                    className="inline-flex w-full items-center justify-center rounded-lg border border-primary/30 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
                  >
                    View Pricing / Upgrade
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-foreground">Before you submit</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />Use a clear title that mentions subject and class level.</li>
              <li className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />Set an accurate monthly fee and weekly schedule.</li>
              <li className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />Upload a relevant banner image (max 5MB).</li>
              <li className="flex gap-2"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />New listings are reviewed by admin before going public.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
