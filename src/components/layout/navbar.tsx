"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { signOut } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useAuthSession } from "@/hooks/use-auth-session";
import type { Plan, Role } from "@/types";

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
  plan?: Plan | null;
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

const PLAN_LABELS: Record<Plan, string> = {
  free: "Free",
  pro: "Pro",
};

const PLAN_BADGE_STYLES: Record<Plan, string> = {
  free: "border-border bg-muted/70 text-muted-foreground",
  pro: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
};

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getDisplayName(user: NavbarUser): string {
  const name = user.name?.trim();
  if (name) return name;
  const emailLocal = user.email?.split("@")[0]?.trim();
  if (emailLocal) return emailLocal;
  return "User";
}

function getInitials(user: NavbarUser): string {
  const source = (user.name?.trim() || user.email?.trim() || "U").trim();
  const parts = source
    .split(/[\s@._-]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function UserAvatar({
  user,
  sizeClass = "h-8 w-8",
  textClass = "text-xs",
}: {
  user: NavbarUser;
  sizeClass?: string;
  textClass?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const image = user.image?.trim() || null;
  const showImage = Boolean(image && image !== failedSrc);
  const displayName = getDisplayName(user);

  if (showImage && image) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element -- user avatar may come from arbitrary configured providers */
      <img
        src={image}
        alt={displayName}
        onError={() => setFailedSrc(image)}
        className={`${sizeClass} shrink-0 rounded-full border border-border object-cover`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10 font-semibold text-primary ${textClass}`}
    >
      {getInitials(user)}
    </span>
  );
}

function RoleBadge({ role, className = "" }: { role: Role; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none ${ROLE_BADGE_STYLES[role]} ${className}`.trim()}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}

function normalizePlan(plan: unknown): Plan | null {
  return plan === "free" || plan === "pro" ? plan : null;
}

function PlanBadge({ plan, className = "" }: { plan: Plan; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none ${PLAN_BADGE_STYLES[plan]} ${className}`.trim()}
    >
      {PLAN_LABELS[plan]}
    </span>
  );
}

function AuthAreaSkeleton() {
  return (
    <div className="hidden items-center gap-2.5 md:flex" aria-hidden="true">
      <div className="h-9 w-20 rounded-lg bg-muted animate-pulse" />
      <div className="h-9 w-9 rounded-lg bg-muted animate-pulse" />
      <div className="h-9 w-36 rounded-lg bg-muted animate-pulse" />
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
  const [profileOpenAtPath, setProfileOpenAtPath] = useState<string | null>(null);
  const desktopProfileRef = useRef<HTMLDivElement | null>(null);
  const mobileProfileRef = useRef<HTMLDivElement | null>(null);
  const isMobileMenuOpen = openAtPath === pathname;
  const profileOpen = profileOpenAtPath === pathname;

  useEffect(() => {
    if (!isMobileMenuOpen && !profileOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpenAtPath(null);
        setOpenAtPath(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen, profileOpen]);

  useEffect(() => {
    if (!profileOpen) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      const inDesktop = desktopProfileRef.current?.contains(target);
      const inMobile = mobileProfileRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setProfileOpenAtPath(null);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [profileOpen]);

  const closeMenu = () => {
    setOpenAtPath(null);
    setProfileOpenAtPath(null);
  };
  const toggleMenu = () =>
    setOpenAtPath((prev) => {
      const next = prev === pathname ? null : pathname;
      if (next === null) setProfileOpenAtPath(null);
      return next;
    });
  const toggleProfileMenu = () => {
    setProfileOpenAtPath((prev) => (prev === pathname ? null : pathname));
  };

  const resolvedUser: NavbarUser | null =
    userOverride !== undefined
      ? userOverride
      : sessionUser
        ? {
            name: sessionUser.name,
            email: sessionUser.email,
            image: sessionUser.image,
            role: sessionUser.role,
            plan: sessionUser.plan,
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
  const displayName = resolvedUser ? getDisplayName(resolvedUser) : "";
  const plan = resolvedUser && resolvedUser.role !== "admin" ? normalizePlan(resolvedUser.plan) : null;

  const profileMenu =
    resolvedUser && dashboardHref ? (
      <div
        className="absolute right-0 top-full z-50 mt-2 w-52 origin-top-right rounded-xl border border-border bg-card p-1.5 shadow-lg shadow-black/5 dark:shadow-black/30"
        role="menu"
        aria-label="Profile menu"
      >
        <Link
          href={dashboardHref}
          role="menuitem"
          onClick={closeMenu}
          className="flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Dashboard
        </Link>
        <Link
          href="/dashboard/profile"
          role="menuitem"
          onClick={closeMenu}
          className="flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Update Profile
        </Link>
        <div className="my-1 h-px bg-border/80" role="separator" />
        <button
          type="button"
          role="menuitem"
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 dark:hover:bg-destructive/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          {signingOut ? "Signing Out..." : "Sign Out"}
        </button>
      </div>
    ) : null;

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

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden min-w-0 flex-1 items-center gap-1 md:flex"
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
          <div className="hidden shrink-0 items-center gap-2 md:flex lg:gap-3">
            <ThemeToggle className="h-9 w-9 shrink-0" />

            <div className="relative" ref={desktopProfileRef}>
              <button
                type="button"
                onClick={toggleProfileMenu}
                aria-label="Open profile menu"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                aria-controls="desktop-profile-menu"
                className="flex items-center gap-2 rounded-xl border border-transparent px-1.5 py-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <UserAvatar user={resolvedUser} />
                <div className="flex min-w-0 items-center gap-2">
                  <span className="hidden max-w-[6rem] truncate text-sm font-semibold text-foreground md:block lg:max-w-[8.5rem]">
                    {displayName}
                  </span>
                  <div className="hidden items-center gap-1.5 md:flex">
                    <RoleBadge role={resolvedUser.role} />
                    {plan && <PlanBadge plan={plan} />}
                  </div>
                </div>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 ${profileOpen ? "rotate-180" : ""}`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              {profileOpen && (
                <div id="desktop-profile-menu">{profileMenu}</div>
              )}
            </div>
          </div>
        ) : (
          <div className="hidden shrink-0 items-center gap-2.5 md:flex">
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
              <div className="h-10 rounded-lg bg-muted animate-pulse" />
              <div className="mt-3 h-10 rounded-lg bg-muted animate-pulse" />
            </div>
          ) : resolvedUser && dashboardHref ? (
            <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
              <div className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5">
                <span className="text-sm font-medium text-muted-foreground">Theme</span>
                <ThemeToggle className="h-9 w-9" />
              </div>

              <div className="relative" ref={mobileProfileRef}>
                <button
                  type="button"
                  onClick={toggleProfileMenu}
                  aria-label="Open profile menu"
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  aria-controls="mobile-profile-menu"
                  className="flex w-full items-center gap-3 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <UserAvatar user={resolvedUser} sizeClass="h-9 w-9" textClass="text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <RoleBadge role={resolvedUser.role} />
                      {plan && <PlanBadge plan={plan} />}
                    </div>
                  </div>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 ${profileOpen ? "rotate-180" : ""}`}
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {profileOpen && (
                  <div
                    id="mobile-profile-menu"
                    className="mt-2 w-full rounded-xl border border-border bg-card p-1.5 shadow-sm shadow-black/5 dark:shadow-black/20"
                    role="menu"
                    aria-label="Profile menu"
                  >
                    <Link
                      href={dashboardHref}
                      role="menuitem"
                      onClick={closeMenu}
                      className="flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      role="menuitem"
                      onClick={closeMenu}
                      className="flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Update Profile
                    </Link>
                    <div className="my-1 h-px bg-border/80" role="separator" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 dark:hover:bg-destructive/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {signingOut ? "Signing Out..." : "Sign Out"}
                    </button>
                  </div>
                )}
              </div>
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
