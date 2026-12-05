"use client";

import Link from "next/link";
import { type ChangeEvent, type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  MapPin,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { ApiError, apiFetchAuth } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import type { Tuition, TuitionApprovalStatus, TuitionMode } from "@/types";

type TutorTuition = Tuition & {
  daysPerWeek: number;
  location: string;
  description: string;
  bannerImage: string;
};

interface EditFormValues {
  title: string;
  subject: string;
  classLevel: string;
  mode: TuitionMode;
  location: string;
  monthlyFee: string;
  daysPerWeek: string;
  description: string;
}

type FormErrors = Partial<Record<keyof EditFormValues | "bannerImage", string>>;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const ALLOWED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];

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

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError || error instanceof Error) return error.message || fallback;
  return fallback;
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function formatFee(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `BDT ${value.toLocaleString("en-US")}`;
}

function approvalLabel(status: TuitionApprovalStatus): string {
  if (status === "approved") return "Approved";
  if (status === "rejected") return "Rejected";
  return "Pending";
}

function approvalBadgeClass(status: TuitionApprovalStatus): string {
  if (status === "approved") {
    return "border-emerald-200 bg-emerald-100 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300";
  }
  if (status === "rejected") {
    return "border-red-200 bg-red-100 text-red-800 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300";
  }
  return "border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300";
}

function activeBadgeClass(isActive: boolean): string {
  return isActive
    ? "border-sky-200 bg-sky-100 text-sky-800 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300"
    : "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-500/20 dark:bg-slate-500/10 dark:text-slate-300";
}

function validateImageFile(file: File): string | undefined {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Invalid image type. Allowed types: JPG, JPEG, PNG, WEBP, GIF.";
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return "Image size must be between 1 byte and 5MB.";
  }
  return undefined;
}

function validateEditForm(values: EditFormValues, hasBanner: boolean): FormErrors {
  const errors: FormErrors = {};
  const title = values.title.trim();
  const subject = values.subject.trim();
  const classLevel = values.classLevel.trim();
  const location = values.location.trim();
  const description = values.description.trim();
  const monthlyFee = Number(values.monthlyFee);
  const daysPerWeek = Number(values.daysPerWeek);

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

  if (!values.monthlyFee.trim() || !Number.isFinite(monthlyFee) || monthlyFee <= 0) {
    errors.monthlyFee = "Monthly fee must be a positive number.";
  } else if (monthlyFee > 1000000) {
    errors.monthlyFee = "Monthly fee is too large.";
  }

  if (!values.daysPerWeek.trim() || !Number.isFinite(daysPerWeek) || !Number.isInteger(daysPerWeek)) {
    errors.daysPerWeek = "Days per week must be a whole number.";
  } else if (daysPerWeek < 1 || daysPerWeek > 7) {
    errors.daysPerWeek = "Days per week must be between 1 and 7.";
  }

  if (!description) errors.description = "Description is required.";
  else if (description.length < 10) errors.description = "Description must be at least 10 characters.";
  else if (description.length > 3000) errors.description = "Description must be 3000 characters or less.";

  if (!hasBanner) errors.bannerImage = "Banner image is required.";

  return errors;
}

function toEditFormValues(tuition: TutorTuition): EditFormValues {
  return {
    title: tuition.title ?? "",
    subject: tuition.subject ?? "",
    classLevel: tuition.classLevel ?? "",
    mode: tuition.mode === "Offline" ? "Offline" : "Online",
    location: tuition.location ?? "",
    monthlyFee: String(tuition.monthlyFee ?? ""),
    daysPerWeek: String(tuition.daysPerWeek ?? ""),
    description: tuition.description ?? "",
  };
}

function StatusPill({ status }: { status: TuitionApprovalStatus }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${approvalBadgeClass(status)}`}>
      {approvalLabel(status)}
    </span>
  );
}

function ActivePill({ isActive }: { isActive: boolean }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${activeBadgeClass(isActive)}`}>
      {isActive ? "Active" : "Closed"}
    </span>
  );
}

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-foreground">
      {children} <span className="text-destructive">*</span>
    </label>
  );
}

function FieldError({ message, id }: { message?: string; id: string }) {
  if (!message) return null;
  return <p id={id} className="mt-1.5 text-xs text-destructive">{message}</p>;
}

const inputClassName =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";
const textareaClassName =
  "min-h-28 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60";

export default function TutorMyTuitionsPage() {
  const [tuitions, setTuitions] = useState<TutorTuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [approvalFilter, setApprovalFilter] = useState<"all" | TuitionApprovalStatus>("all");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "closed">("all");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "fee-high" | "fee-low">("newest");

  const [editing, setEditing] = useState<TutorTuition | null>(null);
  const [editForm, setEditForm] = useState<EditFormValues | null>(null);
  const [editErrors, setEditErrors] = useState<FormErrors>({});
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editPreviewUrl, setEditPreviewUrl] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editStage, setEditStage] = useState<"idle" | "uploading" | "saving">("idle");
  const editFileRef = useRef<HTMLInputElement | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<TutorTuition | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    };
  }, [editPreviewUrl]);

  const loadTuitions = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const data = await apiFetchAuth<TutorTuition[]>("/api/tuitions/my-tuitions");
      setTuitions(Array.isArray(data) ? data : []);
      setError(null);
    } catch (e) {
      setError(getErrorMessage(e, "Failed to load your tuitions."));
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      try {
        const data = await apiFetchAuth<TutorTuition[]>("/api/tuitions/my-tuitions");
        if (!mounted) return;
        setTuitions(Array.isArray(data) ? data : []);
        setError(null);
      } catch (e) {
        if (!mounted) return;
        setError(getErrorMessage(e, "Failed to load your tuitions."));
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => {
      mounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = tuitions.length;
    const approved = tuitions.filter((t) => t.approvalStatus === "approved").length;
    const pending = tuitions.filter((t) => t.approvalStatus === "pending").length;
    const rejected = tuitions.filter((t) => t.approvalStatus === "rejected").length;
    const active = tuitions.filter((t) => t.isActive).length;
    return { total, approved, pending, rejected, active, closed: total - active };
  }, [tuitions]);

  const filteredTuitions = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = tuitions.filter((t) => {
      const matchesSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.classLevel.toLowerCase().includes(q);
      const matchesApproval = approvalFilter === "all" || t.approvalStatus === approvalFilter;
      const matchesActive =
        activeFilter === "all" || (activeFilter === "active" ? t.isActive : !t.isActive);
      return matchesSearch && matchesApproval && matchesActive;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortBy === "fee-high") return (b.monthlyFee ?? 0) - (a.monthlyFee ?? 0);
      if (sortBy === "fee-low") return (a.monthlyFee ?? 0) - (b.monthlyFee ?? 0);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return list;
  }, [tuitions, search, approvalFilter, activeFilter, sortBy]);

  const openEdit = (tuition: TutorTuition) => {
    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    setEditing(tuition);
    setEditForm(toEditFormValues(tuition));
    setEditErrors({});
    setEditImageFile(null);
    setEditPreviewUrl(null);
    setEditStage("idle");
    if (editFileRef.current) editFileRef.current.value = "";
  };

  const closeEdit = () => {
    if (savingEdit) return;
    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    setEditing(null);
    setEditForm(null);
    setEditErrors({});
    setEditImageFile(null);
    setEditPreviewUrl(null);
    setEditStage("idle");
    if (editFileRef.current) editFileRef.current.value = "";
  };

  useEffect(() => {
    if (!editing && !deleteTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (deleteTarget && !deletingId) setDeleteTarget(null);
      if (editing && !savingEdit) {
        if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
        setEditing(null);
        setEditForm(null);
        setEditErrors({});
        setEditImageFile(null);
        setEditPreviewUrl(null);
        setEditStage("idle");
        if (editFileRef.current) editFileRef.current.value = "";
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editing, deleteTarget, deletingId, savingEdit, editPreviewUrl]);

  const setEditField = <K extends keyof EditFormValues>(key: K, value: EditFormValues[K]) => {
    setEditForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    setEditErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleEditImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setEditErrors((prev) => {
      if (!prev.bannerImage) return prev;
      const next = { ...prev };
      delete next.bannerImage;
      return next;
    });
    if (!file) return;

    const imageError = validateImageFile(file);
    if (imageError) {
      setEditImageFile(null);
      if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
      setEditPreviewUrl(null);
      if (editFileRef.current) editFileRef.current.value = "";
      setEditErrors((prev) => ({ ...prev, bannerImage: imageError }));
      return;
    }

    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    setEditImageFile(file);
    setEditPreviewUrl(URL.createObjectURL(file));
  };

  const clearNewEditImage = () => {
    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    setEditImageFile(null);
    setEditPreviewUrl(null);
    if (editFileRef.current) editFileRef.current.value = "";
  };

  const submitEdit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editing || !editForm || savingEdit) return;

    const hasBanner = Boolean(editImageFile || editing.bannerImage);
    const nextErrors = validateEditForm(editForm, hasBanner);
    setEditErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSavingEdit(true);
    try {
      let bannerImage = editing.bannerImage;

      if (editImageFile) {
        setEditStage("uploading");
        const imageForm = new FormData();
        imageForm.append("image", editImageFile);
        const uploadResult = await apiFetchAuth<{ imageUrl: string }>("/api/tuitions/upload-image", {
          method: "POST",
          body: imageForm,
        });
        const imageUrl = uploadResult?.imageUrl?.trim();
        if (!imageUrl) throw new ApiError("Image upload failed: missing image URL.", 500);
        bannerImage = imageUrl;
      }

      setEditStage("saving");
      const payload = {
        title: editForm.title.trim(),
        subject: editForm.subject.trim(),
        classLevel: editForm.classLevel.trim(),
        mode: editForm.mode,
        location: editForm.location.trim(),
        monthlyFee: Number(editForm.monthlyFee),
        daysPerWeek: Number(editForm.daysPerWeek),
        description: editForm.description.trim(),
        bannerImage,
      };

      const updated = await apiFetchAuth<TutorTuition>(`/api/tuitions/${editing._id}`, {
        method: "PATCH",
        body: payload,
      });

      setTuitions((prev) => prev.map((t) => (t._id === editing._id ? { ...t, ...updated } : t)));
      toast.success(
        updated.approvalStatus === "pending" && editing.approvalStatus === "approved"
          ? "Tuition updated and sent for admin re-approval."
          : "Tuition updated successfully.",
      );
      closeEdit();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update tuition."));
    } finally {
      setSavingEdit(false);
      setEditStage("idle");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deletingId) return;
    const id = deleteTarget._id;
    setDeletingId(id);
    try {
      await apiFetchAuth(`/api/tuitions/${id}`, { method: "DELETE" });
      setTuitions((prev) => prev.filter((t) => t._id !== id));
      setDeleteTarget(null);
      toast.success("Tuition deleted successfully.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to delete tuition."));
    } finally {
      setDeletingId(null);
    }
  };

  const toggleActive = async (tuition: TutorTuition) => {
    if (togglingId) return;
    const nextValue = !tuition.isActive;
    setTogglingId(tuition._id);
    try {
      const updated = await apiFetchAuth<TutorTuition>(`/api/tuitions/${tuition._id}/status`, {
        method: "PATCH",
        body: { isActive: nextValue },
      });
      setTuitions((prev) => prev.map((t) => (t._id === tuition._id ? { ...t, ...updated } : t)));
      toast.success(nextValue ? "Tuition activated." : "Tuition closed.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update tuition status."));
    } finally {
      setTogglingId(null);
    }
  };

  const hasActiveFilters = Boolean(search.trim()) || approvalFilter !== "all" || activeFilter !== "all";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">My Tuitions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your tuition listings, update details, and control whether they are active or closed.
          </p>
        </div>
        <Link
          href="/dashboard/tutor/post-tuition"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Post New Tuition
        </Link>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
          <button
            type="button"
            onClick={() => void loadTuitions()}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-destructive/30 bg-background px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: "Total", value: stats.total },
          { label: "Approved", value: stats.approved },
          { label: "Pending", value: stats.pending },
          { label: "Rejected", value: stats.rejected },
          { label: "Active / Closed", value: `${stats.active} / ${stats.closed}` },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-border bg-card p-4 shadow-xs">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{item.label}</p>
            <p className="mt-2 text-2xl font-bold text-foreground">{loading ? "—" : item.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-2">
            <label htmlFor="search" className="mb-1.5 block text-sm font-medium text-foreground">Search</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                id="search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title or subject..."
                className={`${inputClassName} pl-9`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="approvalFilter" className="mb-1.5 block text-sm font-medium text-foreground">Approval status</label>
            <select id="approvalFilter" value={approvalFilter} onChange={(e) => setApprovalFilter(e.target.value as "all" | TuitionApprovalStatus)} className={inputClassName}>
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label htmlFor="activeFilter" className="mb-1.5 block text-sm font-medium text-foreground">Listing status</label>
            <select id="activeFilter" value={activeFilter} onChange={(e) => setActiveFilter(e.target.value as "all" | "active" | "closed")} className={inputClassName}>
              <option value="all">All listings</option>
              <option value="active">Active</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <label htmlFor="sortBy" className="text-sm text-muted-foreground">Sort by</label>
            <select id="sortBy" value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="fee-high">Fee: high to low</option>
              <option value="fee-low">Fee: low to high</option>
            </select>
          </div>
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium text-foreground">{filteredTuitions.length}</span> of {tuitions.length}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-border bg-card">
              <Skeleton className="h-40 w-full rounded-none" />
              <div className="space-y-3 p-4">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : tuitions.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center shadow-xs">
          <h2 className="text-lg font-semibold text-foreground">No tuitions posted yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            You haven&apos;t created any tuition listings. Post your first tuition to start receiving student applications.
          </p>
          <Link href="/dashboard/tutor/post-tuition" className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90">
            Post a Tuition
          </Link>
        </div>
      ) : filteredTuitions.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-10 text-center shadow-xs">
          <h2 className="text-base font-semibold text-foreground">No matching tuitions</h2>
          <p className="mt-1 text-sm text-muted-foreground">Try adjusting your search or filters.</p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => { setSearch(""); setApprovalFilter("all"); setActiveFilter("all"); }}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:bg-muted"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredTuitions.map((tuition) => {
            const isToggling = togglingId === tuition._id;
            const isDeleting = deletingId === tuition._id;
            return (
              <article key={tuition._id} className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                <div className="relative h-44 bg-muted">
                  {tuition.bannerImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={tuition.bannerImage} alt={tuition.title} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No banner image</div>
                  )}
                  <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                    <StatusPill status={tuition.approvalStatus} />
                    <ActivePill isActive={tuition.isActive} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="min-w-0">
                    <h2 className="line-clamp-2 text-base font-semibold text-foreground">{tuition.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{tuition.subject} • {tuition.classLevel}</p>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    <div className="rounded-lg bg-muted/50 px-3 py-2">
                      <p className="text-xs text-muted-foreground">Mode</p>
                      <p className="font-medium text-foreground">{tuition.mode}</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 px-3 py-2">
                      <p className="text-xs text-muted-foreground">Monthly Fee</p>
                      <p className="font-medium text-foreground">{formatFee(tuition.monthlyFee)}</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 px-3 py-2">
                      <p className="text-xs text-muted-foreground">Days / Week</p>
                      <p className="font-medium text-foreground">{tuition.daysPerWeek ?? "—"}</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 px-3 py-2">
                      <p className="text-xs text-muted-foreground">Created</p>
                      <p className="font-medium text-foreground">{formatDate(tuition.createdAt)}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="line-clamp-1">{tuition.location || "—"}</span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5">
                    <div>
                      <p className="text-sm font-medium text-foreground">{tuition.isActive ? "Listing is active" : "Listing is closed"}</p>
                      <p className="text-xs text-muted-foreground">
                        {tuition.isActive ? "Students can discover this if approved." : "Hidden from public listings."}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={tuition.isActive}
                      aria-label={`${tuition.isActive ? "Close" : "Activate"} ${tuition.title}`}
                      disabled={isToggling || isDeleting}
                      onClick={() => void toggleActive(tuition)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 ${tuition.isActive ? "bg-primary" : "bg-muted-foreground/30"}`}
                    >
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${tuition.isActive ? "translate-x-5" : "translate-x-0.5"}`} />
                    </button>
                  </div>

                  {tuition.approvalStatus === "rejected" && (
                    <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                      This tuition was rejected by admin. You can edit and resubmit details; approval status is controlled by admin review.
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                    <button
                      type="button"
                      onClick={() => openEdit(tuition)}
                      disabled={isDeleting || isToggling}
                      className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(tuition)}
                      disabled={isDeleting || isToggling}
                      className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 text-sm font-medium text-destructive hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Trash2 className="h-4 w-4" aria-hidden="true" />}
                      Delete
                    </button>
                    {isToggling && <span className="inline-flex items-center gap-2 px-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" />Updating...</span>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="delete-dialog-title">
          <button type="button" className="absolute inset-0 bg-black/50" aria-label="Close delete confirmation" onClick={() => { if (!deletingId) setDeleteTarget(null); }} />
          <div className="relative w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
            <h2 id="delete-dialog-title" className="text-lg font-semibold text-foreground">Delete tuition?</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              This will permanently delete <span className="font-medium text-foreground">{deleteTarget.title}</span>. This action cannot be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={Boolean(deletingId)}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={Boolean(deletingId)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-destructive px-4 text-sm font-semibold text-destructive-foreground hover:opacity-90 disabled:opacity-60"
              >
                {deletingId ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                {deletingId ? "Deleting..." : "Delete Tuition"}
              </button>
            </div>
          </div>
        </div>
      )}

      {editing && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="edit-dialog-title">
          <button type="button" className="absolute inset-0 bg-black/50" aria-label="Close edit dialog" onClick={closeEdit} />
          <div className="relative flex max-h-[calc(100vh-2rem)] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
              <div>
                <h2 id="edit-dialog-title" className="text-lg font-semibold text-foreground">Edit Tuition</h2>
                <p className="mt-1 text-sm text-muted-foreground">Update your tuition details. Approval status is managed by admin.</p>
              </div>
              <button type="button" onClick={closeEdit} disabled={savingEdit} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-60" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={submitEdit} className="overflow-y-auto px-5 py-5">
              {editing.approvalStatus === "approved" && (
                <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
                  This tuition is currently approved. If you save changes, the backend will send it back to <span className="font-semibold">Pending</span> for admin re-approval.
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <FieldLabel htmlFor="edit-title">Title</FieldLabel>
                  <input id="edit-title" value={editForm.title} onChange={(e) => setEditField("title", e.target.value)} className={inputClassName} maxLength={120} disabled={savingEdit} aria-invalid={!!editErrors.title} aria-describedby={editErrors.title ? "edit-title-error" : undefined} />
                  <FieldError id="edit-title-error" message={editErrors.title} />
                </div>
                <div>
                  <FieldLabel htmlFor="edit-subject">Subject</FieldLabel>
                  <input id="edit-subject" list="edit-subject-options" value={editForm.subject} onChange={(e) => setEditField("subject", e.target.value)} className={inputClassName} maxLength={80} disabled={savingEdit} aria-invalid={!!editErrors.subject} aria-describedby={editErrors.subject ? "edit-subject-error" : undefined} />
                  <datalist id="edit-subject-options">{SUBJECT_OPTIONS.map((o) => <option key={o} value={o} />)}</datalist>
                  <FieldError id="edit-subject-error" message={editErrors.subject} />
                </div>
                <div>
                  <FieldLabel htmlFor="edit-classLevel">Class Level</FieldLabel>
                  <input id="edit-classLevel" list="edit-class-options" value={editForm.classLevel} onChange={(e) => setEditField("classLevel", e.target.value)} className={inputClassName} maxLength={80} disabled={savingEdit} aria-invalid={!!editErrors.classLevel} aria-describedby={editErrors.classLevel ? "edit-classLevel-error" : undefined} />
                  <datalist id="edit-class-options">{CLASS_LEVEL_OPTIONS.map((o) => <option key={o} value={o} />)}</datalist>
                  <FieldError id="edit-classLevel-error" message={editErrors.classLevel} />
                </div>
                <div>
                  <FieldLabel htmlFor="edit-mode">Mode</FieldLabel>
                  <select id="edit-mode" value={editForm.mode} onChange={(e) => setEditField("mode", e.target.value as TuitionMode)} className={inputClassName} disabled={savingEdit}>
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                  </select>
                  <FieldError id="edit-mode-error" message={editErrors.mode} />
                </div>
                <div>
                  <FieldLabel htmlFor="edit-location">Location</FieldLabel>
                  <input id="edit-location" value={editForm.location} onChange={(e) => setEditField("location", e.target.value)} className={inputClassName} maxLength={120} disabled={savingEdit} aria-invalid={!!editErrors.location} aria-describedby={editErrors.location ? "edit-location-error" : undefined} />
                  <FieldError id="edit-location-error" message={editErrors.location} />
                </div>
                <div>
                  <FieldLabel htmlFor="edit-monthlyFee">Monthly Fee (BDT)</FieldLabel>
                  <input id="edit-monthlyFee" type="number" min={1} step="1" value={editForm.monthlyFee} onChange={(e) => setEditField("monthlyFee", e.target.value)} className={inputClassName} disabled={savingEdit} aria-invalid={!!editErrors.monthlyFee} aria-describedby={editErrors.monthlyFee ? "edit-monthlyFee-error" : undefined} />
                  <FieldError id="edit-monthlyFee-error" message={editErrors.monthlyFee} />
                </div>
                <div>
                  <FieldLabel htmlFor="edit-daysPerWeek">Days Per Week</FieldLabel>
                  <input id="edit-daysPerWeek" type="number" min={1} max={7} step="1" value={editForm.daysPerWeek} onChange={(e) => setEditField("daysPerWeek", e.target.value)} className={inputClassName} disabled={savingEdit} aria-invalid={!!editErrors.daysPerWeek} aria-describedby={editErrors.daysPerWeek ? "edit-daysPerWeek-error" : undefined} />
                  <FieldError id="edit-daysPerWeek-error" message={editErrors.daysPerWeek} />
                </div>
                <div className="md:col-span-2">
                  <FieldLabel htmlFor="edit-description">Description</FieldLabel>
                  <textarea id="edit-description" value={editForm.description} onChange={(e) => setEditField("description", e.target.value)} className={textareaClassName} maxLength={3000} disabled={savingEdit} aria-invalid={!!editErrors.description} aria-describedby={editErrors.description ? "edit-description-error" : undefined} />
                  <div className="mt-1.5 flex items-start justify-between gap-3">
                    <FieldError id="edit-description-error" message={editErrors.description} />
                    <p className="ml-auto text-xs text-muted-foreground">{editForm.description.trim().length}/3000</p>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <FieldLabel htmlFor="edit-bannerImage">Banner Image</FieldLabel>
                  <div className="rounded-xl border border-dashed border-border bg-background/50 p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40 sm:w-56 sm:shrink-0">
                        {editPreviewUrl || editing.bannerImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={editPreviewUrl || editing.bannerImage} alt="Tuition banner preview" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-muted-foreground"><ImagePlus className="h-7 w-7" /><span className="text-xs">No image</span></div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-3">
                        <p className="text-sm text-muted-foreground">Keep the current image or upload a replacement (JPG, PNG, WEBP, GIF, max 5MB).</p>
                        <div className="flex flex-wrap items-center gap-3">
                          <label htmlFor="edit-bannerImage" className={`inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted ${savingEdit ? "pointer-events-none opacity-60" : ""}`}>
                            <Upload className="h-4 w-4" aria-hidden="true" />
                            {editImageFile ? "Replace Selected" : "Choose New Image"}
                          </label>
                          {editImageFile && (
                            <button type="button" onClick={clearNewEditImage} disabled={savingEdit} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60">
                              <X className="h-4 w-4" aria-hidden="true" />Remove New Image
                            </button>
                          )}
                        </div>
                        <input ref={editFileRef} id="edit-bannerImage" type="file" accept={ALLOWED_IMAGE_EXTENSIONS.join(",")} onChange={handleEditImageChange} className="sr-only" disabled={savingEdit} />
                        {editImageFile ? (
                          <p className="truncate text-xs text-muted-foreground">New image: <span className="font-medium text-foreground">{editImageFile.name}</span></p>
                        ) : (
                          <p className="text-xs text-muted-foreground">Current banner image will be kept unless you choose a new one.</p>
                        )}
                        <FieldError id="edit-bannerImage-error" message={editErrors.bannerImage} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <button type="button" onClick={closeEdit} disabled={savingEdit} className="inline-flex h-11 items-center justify-center rounded-lg border border-border px-5 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60">
                  Cancel
                </button>
                <button type="submit" disabled={savingEdit} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
                  {savingEdit ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                  {savingEdit ? (editStage === "uploading" ? "Uploading image..." : "Saving changes...") : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
