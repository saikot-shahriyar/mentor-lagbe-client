"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { signOut } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useAuthSession } from "@/hooks/use-auth-session";
import type { Role } from "@/types";

interface NavItem {
  label: string;
  href: string;
}

/**
 * Expected user data contract for auth UI.
 * Compatible with `User` from `@/types` and BetterAuth session user payloads.
 */
export interface NavbarUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: Role;
}

export interface NavbarProps {
  /** Optional override for authenticated user (used mainly for testing/compatibility). */
  user?: NavbarUser | null;
  /** Optional sign-out handler override. */
  onSignOut?: () => void | Promise<void>;
  /** Optional external sign-out loading state. */
  isSigningOut?: boolean;
}

const PUBLIC_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Browse Tuitions", href: "/tuitions" },
  { label: "Pricing", href: "/pricing" },
  { label: "How It Works", href: "/about" },
];

export const ROLE_DASHBOARD_ROUTES: Record<Role, string> = {
  student: "/dashboard/student",
  tutor: "/dashboard/tutor",
  admin: "/dashboard/admin",
};

const ROLE_LABELS: Record<Role, string> = {
  student: "Student",
  tutor: "Tutor",
  admin: "Admin",
};

const ROLE_BADGE_STYLES: Record<Role, string> = {
  student: "border-primary/20 bg-primary/10 text-primary",
  tutor: "border-accent/30 bg-accent/15 text-amber-700 dark:text-amber-300",
  admin: "border-destructive/20 bg-destructive/10 text-destructive",
};

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getUserDisplayName(user: NavbarUser): string {
  const trimmed = user.name?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : "MentorLagbe User";
}

function getUserInitials(displayName: string): string {
  const parts = displayName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "M";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface UserAvatarProps {
  image?: string | null;
  displayName: string;
}

function UserAvatar({ image, displayName }: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(image && image !== failedSrc);

  if (showImage && image) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element -- Allows arbitrary user avatar URLs before remotePatterns are configured */
      <img
        src={image}
        alt={displayName}
        onError={() => setFailedSrc(image)}
        className="h-8 w-8 shrink-0 rounded-full border border-border object-cover"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-xs font-semibold text-primary"
    >
      {getUserInitials(displayName)}
    </span>
  );
}

function AuthAreaSkeleton() {
  return (
    <div
      className="hidden items-center gap-2.5 md:flex"
      aria-hidden="true"
    >
      <div className="h-9 w-9 rounded-lg bg-muted animate-pulse" />
      <div className="h-9 w-20 rounded-lg bg-muted animate-pulse" />
      <div className="h-9 w-20 rounded-lg bg-muted animate-pulse" />
    </div>
  );
}

export function Navbar({
  user: userOverride,
  onSignOut,
  isSigningOut: isSigningOutOverride,
}: NavbarProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user: sessionUser, isPending } = useAuthSession();
  const [openAtPath, setOpenAtPath] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const isMobileMenuOpen = openAtPath === pathname;

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenAtPath(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const closeMenu = () => setOpenAtPath(null);
  const toggleMenu = () =>
    setOpenAtPath((prev) => (prev === pathname ? null : pathname));

  const resolvedUser: NavbarUser | null =
    userOverride !== undefined
      ? userOverride
      : sessionUser
        ? {
            name: sessionUser.name,
            email: sessionUser.email,
            image: sessionUser.image,
            role: sessionUser.role,
          }
        : null;

  const signingOut = isSigningOutOverride ?? isSigningOut;
  const showSessionLoading = userOverride === undefined && isPending;

  const handleSignOut = async () => {
    if (signingOut) return;
    closeMenu();

    if (onSignOut) {
      await onSignOut();
      return;
    }

    setIsSigningOut(true);
    try {
      const { error } = await signOut();
      if (error) {
        toast.error(error.message || "Unable to sign out. Please try again.");
        return;
      }

      toast.success("Signed out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  };

  const dashboardHref = resolvedUser ? ROLE_DASHBOARD_ROUTES[resolvedUser.role] : null;
  const displayName = resolvedUser ? getUserDisplayName(resolvedUser) : "";
  const roleLabel = resolvedUser ? ROLE_LABELS[resolvedUser.role] : "";
  const roleBadgeClass = resolvedUser ? ROLE_BADGE_STYLES[resolvedUser.role] : "";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </span>
          <span className="text-lg font-bold tracking-tight text-foreground">
            Mentor<span className="text-primary">Lagbe</span>
          </span>
        </Link>

        {/* Desktop Public Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex md:items-center md:gap-1"
        >
          {PUBLIC_NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:px-3.5 ${
                  active
                    ? "bg-primary/10 font-semibold text-primary"
                    : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Side */}
        {showSessionLoading ? (
          <AuthAreaSkeleton />
        ) : resolvedUser && dashboardHref ? (
          <div className="hidden md:flex md:items-center md:gap-2 lg:gap-3">
            <Link
              href={dashboardHref}
              aria-current={
                isRouteActive(pathname, dashboardHref) ? "page" : undefined
              }
              className={`rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isRouteActive(pathname, dashboardHref)
                  ? "bg-primary/10 font-semibold text-primary"
                  : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              Dashboard
            </Link>

            <Link
              href="/dashboard/profile"
              aria-current={
                isRouteActive(pathname, "/dashboard/profile") ? "page" : undefined
              }
              className={`rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isRouteActive(pathname, "/dashboard/profile")
                  ? "bg-primary/10 font-semibold text-primary"
                  : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              Update Profile
            </Link>

            <ThemeToggle className="h-9 w-9 shrink-0" />

            <div className="flex items-center gap-2 border-l border-border pl-3">
              <UserAvatar image={resolvedUser.image} displayName={displayName} />
              <div className="hidden lg:flex lg:flex-col lg:leading-tight">
                <span className="max-w-32.5 truncate text-sm font-semibold text-foreground">
                  {displayName}
                </span>
              </div>
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${roleBadgeClass}`}
              >
                {roleLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              {signingOut ? "Signing Out..." : "Sign Out"}
            </button>
          </div>
        ) : (
          <div className="hidden md:flex md:items-center md:gap-2.5">
            <ThemeToggle className="h-9 w-9 shrink-0" />
            <Link
              href="/sign-in"
              className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Sign Up
            </Link>
          </div>
        )}

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={toggleMenu}
          aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
          className="inline-flex items-center justify-center rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
        >
          {isMobileMenuOpen ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="4" x2="20" y1="12" y2="12" />
              <line x1="4" x2="20" y1="18" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div id="mobile-navigation" className="border-t border-border bg-card px-4 pb-5 pt-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const active = isRouteActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? "bg-primary/10 font-semibold text-primary"
                      : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {showSessionLoading ? (
            <div className="mt-4 border-t border-border pt-4" aria-hidden="true">
              <div className="h-12 rounded-lg bg-muted animate-pulse" />
              <div className="mt-3 h-10 rounded-lg bg-muted animate-pulse" />
            </div>
          ) : resolvedUser && dashboardHref ? (
            <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
              <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <UserAvatar image={resolvedUser.image} displayName={displayName} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {displayName}
                    </p>
                    {resolvedUser.email && (
                      <p className="truncate text-xs text-muted-foreground">
                        {resolvedUser.email}
                      </p>
                    )}
                  </div>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${roleBadgeClass}`}
                >
                  {roleLabel}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium text-foreground">
                <span>Theme</span>
                <ThemeToggle className="h-9 w-9" />
              </div>

              <Link
                href={dashboardHref}
                onClick={closeMenu}
                aria-current={isRouteActive(pathname, dashboardHref) ? "page" : undefined}
                className={`rounded-lg px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isRouteActive(pathname, dashboardHref)
                    ? "bg-primary/10 font-semibold text-primary"
                    : "font-medium text-foreground hover:bg-muted"
                }`}
              >
                Dashboard
              </Link>

              <Link
                href="/dashboard/profile"
                onClick={closeMenu}
                aria-current={isRouteActive(pathname, "/dashboard/profile") ? "page" : undefined}
                className={`rounded-lg px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isRouteActive(pathname, "/dashboard/profile")
                    ? "bg-primary/10 font-semibold text-primary"
                    : "font-medium text-foreground hover:bg-muted"
                }`}
              >
                Update Profile
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="mt-1 w-full rounded-lg border border-border bg-card px-4 py-2.5 text-center text-sm font-medium text-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                {signingOut ? "Signing Out..." : "Sign Out"}
              </button>
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-2.5 border-t border-border pt-4">
              <div className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium text-foreground">
                <span>Theme</span>
                <ThemeToggle className="h-9 w-9" />
              </div>
              <Link
                href="/sign-in"
                onClick={closeMenu}
                className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-center text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                onClick={closeMenu}
                className="w-full rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
