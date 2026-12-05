"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import DashboardLoading from "../loading";
import { DashboardShell, type DashboardNavItem } from "@/components/dashboard/dashboard-shell";
import { useAuthSession } from "@/hooks/use-auth-session";
import { apiFetchAuth } from "@/lib/api";
import { getAuthToken } from "@/lib/auth-token";
import { signOut } from "@/lib/auth-client";
import { Skeleton } from "@/components/ui/skeleton";
import type { Role } from "@/types";

type Profile = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  phone?: string | null;
  bio?: string | null;
  plan?: "free" | "pro" | string;
};

const NAV_BY_ROLE: Record<Role, { items: DashboardNavItem[]; label: string; subtitle: string }> = {
  student: {
    label: "Student",
    subtitle: "MentorLagbe Student Dashboard",
    items: [
      { label: "Overview", href: "/dashboard/student", icon: "overview" },
      { label: "My Applications", href: "/dashboard/student/my-applications", icon: "applications" },
    ],
  },
  tutor: {
    label: "Tutor",
    subtitle: "MentorLagbe Tutor Dashboard",
    items: [
      { label: "Overview", href: "/dashboard/tutor", icon: "overview" },
      { label: "Post Tuition", href: "/dashboard/tutor/post-tuition", icon: "tuitions" },
      { label: "My Tuitions", href: "/dashboard/tutor/my-tuitions", icon: "tuitions" },
      { label: "Applicants", href: "/dashboard/tutor/applicants", icon: "users" },
    ],
  },
  admin: {
    label: "Admin",
    subtitle: "MentorLagbe Admin Dashboard",
    items: [
      { label: "Overview", href: "/dashboard/admin", icon: "overview" },
      { label: "User Management", href: "/dashboard/admin/users", icon: "users" },
      { label: "Tuition Approval", href: "/dashboard/admin/tuitions", icon: "tuitions" },
      { label: "Transactions", href: "/dashboard/admin/transactions", icon: "transactions" },
    ],
  },
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function validateProfile(name: string, phone: string, bio: string) {
  const errors: { name?: string; phone?: string; bio?: string } = {};
  const n = name.trim();
  const p = phone.trim();
  const b = bio.trim();
  if (!n) errors.name = "Name is required.";
  else if (n.length < 2) errors.name = "Name must be at least 2 characters.";
  else if (n.length > 80) errors.name = "Name must be 80 characters or less.";
  if (p && p.length < 6) errors.phone = "Phone number must be at least 6 characters.";
  if (p && p.length > 30) errors.phone = "Phone number must be 30 characters or less.";
  if (p && !/^[0-9+()\-\s]+$/.test(p)) errors.phone = "Phone number contains invalid characters.";
  if (b.length > 500) errors.bio = "Bio must be 500 characters or less.";
  return errors;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, status, refetch } = useAuthSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; phone?: string; bio?: string; image?: string }>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
  }, [previewUrl]);

  useEffect(() => {
    if (status !== "authenticated") return;
    let mounted = true;
    const run = async () => {
      try {
        const data = await apiFetchAuth<Profile>("/api/users/me");
        if (!mounted) return;
        setProfile(data);
        setName(data.name || "");
        setPhone(data.phone || "");
        setBio(data.bio || "");
        setImageUrl(data.image || "");
        setError(null);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load profile.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void run();
    return () => { mounted = false; };
  }, [status]);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      const { error: signOutError } = await signOut();
      if (signOutError) { toast.error(signOutError.message || "Unable to sign out."); return; }
      toast.success("Signed out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to sign out.");
    } finally {
      setIsSigningOut(false);
    }
  };

  const onFileChange = (file: File | null) => {
    setFieldErrors((p) => ({ ...p, image: undefined }));
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  };

  const handleImageUpload = async () => {
    if (!selectedFile || uploading) return;
    if (!ALLOWED_TYPES.has(selectedFile.type)) {
      setFieldErrors((p) => ({ ...p, image: "Please select a JPG, PNG, WEBP, or GIF image." }));
      return;
    }
    if (selectedFile.size <= 0 || selectedFile.size > MAX_IMAGE_BYTES) {
      setFieldErrors((p) => ({ ...p, image: "Image size must be between 1 byte and 5MB." }));
      return;
    }
    setUploading(true);
    try {
      const tokenResult = await getAuthToken();
      if (!tokenResult.token) throw new Error(tokenResult.error?.message || "Unable to authenticate upload.");
      const form = new FormData();
      form.append("image", selectedFile);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/me/image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${tokenResult.token}` },
        body: form,
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) throw new Error(payload?.message || "Image upload failed.");
      const nextImage = payload?.data?.imageUrl || payload?.data?.user?.image || "";
      const nextUser = payload?.data?.user as Profile | undefined;
      if (nextUser) setProfile(nextUser);
      if (nextImage) setImageUrl(nextImage);
      onFileChange(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      await refetch();
      router.refresh();
      toast.success("Profile image updated.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const errors = validateProfile(name, phone, bio);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setSaving(true);
    try {
      const body: { name: string; phone: string; bio: string; image?: string } = {
        name: name.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
      };
      const trimmedImage = imageUrl.trim();
      if (trimmedImage) body.image = trimmedImage;
      const updated = await apiFetchAuth<Profile>("/api/users/me", { method: "PATCH", body });
      setProfile(updated);
      setName(updated.name || "");
      setPhone(updated.phone || "");
      setBio(updated.bio || "");
      setImageUrl(updated.image || "");
      await refetch();
      router.refresh();
      toast.success("Profile updated successfully.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (status === "loading") return <DashboardLoading />;
  if (status !== "authenticated" || !user) return <DashboardLoading />;

  const nav = NAV_BY_ROLE[user.role] ?? NAV_BY_ROLE.student;
  const displayImage = previewUrl || imageUrl || profile?.image || user.image || "";
  const displayName = name || profile?.name || user.name || "User";

  return (
    <DashboardShell
      user={{ ...user, name: profile?.name || user.name, image: (profile?.image as string | null | undefined) ?? user.image }}
      navItems={nav.items}
      title="Update Profile"
      sidebarLabel={nav.label}
      subtitle={nav.subtitle}
      onSignOut={handleSignOut}
      isSigningOut={isSigningOut}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Update Profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your personal information and profile picture.</p>
        </div>

        {error && <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>}

        {loading ? (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-6 space-y-4"><Skeleton className="h-24 w-24 rounded-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>
            <div className="rounded-xl border border-border bg-card p-6 space-y-4 lg:col-span-2"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-24 w-full" /><Skeleton className="h-10 w-32" /></div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <section className="rounded-xl border border-border bg-card p-6 shadow-xs">
              <h2 className="text-base font-semibold text-foreground">Profile Picture</h2>
              <p className="mt-1 text-sm text-muted-foreground">Upload a JPG, PNG, WEBP, or GIF image (max 5MB).</p>
              <div className="mt-5 flex items-center gap-4">
                {displayImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={displayImage} alt={displayName} className="h-24 w-24 rounded-full border border-border object-cover bg-muted" />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border border-border bg-primary/10 text-xl font-semibold text-primary">
                    {(displayName || "U").slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
                  <p className="truncate text-xs text-muted-foreground">{profile?.email || user.email}</p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <label htmlFor="profileImage" className="block text-sm font-medium text-foreground">Upload image</label>
                <input
                  ref={fileInputRef}
                  id="profileImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => onFileChange(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border file:border-border file:bg-background file:px-3 file:py-2 file:text-sm file:font-medium file:text-foreground hover:file:bg-muted"
                />
                {fieldErrors.image && <p className="text-xs text-destructive">{fieldErrors.image}</p>}
                <button
                  type="button"
                  onClick={() => void handleImageUpload()}
                  disabled={!selectedFile || uploading}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {uploading ? "Uploading..." : "Upload Image"}
                </button>
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-2">
              <h2 className="text-base font-semibold text-foreground">Personal Information</h2>
              <p className="mt-1 text-sm text-muted-foreground">Email, role, and plan are managed by the system.</p>

              <form onSubmit={handleSave} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-foreground">Full Name <span className="text-destructive">*</span></label>
                    <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                    {fieldErrors.name && <p className="mt-1.5 text-xs text-destructive">{fieldErrors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-foreground">Email</label>
                    <input id="email" value={profile?.email || user.email || ""} readOnly className="h-11 w-full rounded-lg border border-input bg-muted px-3 text-sm text-muted-foreground" />
                  </div>
                  <div>
                    <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-foreground">Phone</label>
                    <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. +8801XXXXXXXXX" className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                    {fieldErrors.phone && <p className="mt-1.5 text-xs text-destructive">{fieldErrors.phone}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-foreground">Role</label>
                      <div className="flex h-11 items-center rounded-lg border border-input bg-muted px-3 text-sm capitalize text-muted-foreground">{profile?.role || user.role}</div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-foreground">Plan</label>
                      <div className="flex h-11 items-center rounded-lg border border-input bg-muted px-3 text-sm capitalize text-muted-foreground">{profile?.plan || "free"}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="bio" className="mb-1.5 block text-sm font-medium text-foreground">Bio</label>
                  <textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={5} placeholder="Tell others a bit about yourself..." className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                  {fieldErrors.bio && <p className="mt-1.5 text-xs text-destructive">{fieldErrors.bio}</p>}
                </div>

                <div>
                  <label htmlFor="imageUrl" className="mb-1.5 block text-sm font-medium text-foreground">Profile Image URL <span className="text-muted-foreground">(optional)</span></label>
                  <input id="imageUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
                  <p className="mt-1.5 text-xs text-muted-foreground">You can paste an image URL, or upload a file above.</p>
                </div>

                <button type="submit" disabled={saving} className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60">
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </section>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
