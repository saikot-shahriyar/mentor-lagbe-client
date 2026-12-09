"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BookOpenCheck,
  Bookmark,
  CreditCard,
  FileText,
  LayoutDashboard,
  Menu,
  Shield,
  Users,
  X,
} from "lucide-react";

import type { AuthUser } from "@/lib/auth-client";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: "overview" | "users" | "tuitions" | "transactions" | "applications" | "bookmarks";
}

const icons = {
  overview: LayoutDashboard,
  users: Users,
  tuitions: BookOpenCheck,
  transactions: CreditCard,
  applications: FileText,
  bookmarks: Bookmark,
} as const;

function isActive(pathname: string, href: string) {
  return pathname === href;
}

function getInitials(name?: string | null) {
  const parts = (name || "User").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DashboardShell({
  user,
  navItems,
  title,
  sidebarLabel = "Admin",
  subtitle = "MentorLagbe Admin Dashboard",
  children,
}: {
  user: AuthUser;
  navItems: DashboardNavItem[];
  title: string;
  sidebarLabel?: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const nav = (
    <nav className="space-y-1" aria-label="Dashboard navigation">
      {navItems.map((item) => {
        const Icon = icons[item.icon];
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              active
                ? "bg-primary/10 font-semibold text-primary"
                : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const profile = (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-background/60 p-3">
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.image}
          alt={user.name || "User"}
          className="h-10 w-10 rounded-full border border-border object-cover"
        />
      ) : (
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-xs font-semibold text-primary">
          {getInitials(user.name)}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">{user.name || "User"}</p>
        <p className="inline-flex items-center gap-1 text-xs capitalize text-muted-foreground">
          <Shield className="h-3 w-3" aria-hidden="true" />
          {user.role}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="mx-auto flex max-w-[1600px]">
        {/* Desktop sidebar */}
        <aside className="hidden w-72 shrink-0 border-r border-border bg-card lg:flex lg:min-h-[calc(100vh-4rem)] lg:flex-col lg:p-5">
          <div className="space-y-6">
            {profile}
            <div>
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{sidebarLabel}</p>
              {nav}
            </div>
          </div>
        </aside>

        {/* Mobile sidebar */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
            <aside className="absolute left-0 top-0 flex h-full w-80 max-w-[85vw] flex-col border-r border-border bg-card p-5 shadow-xl">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">Dashboard</span>
                  <button onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted" aria-label="Close sidebar">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                {profile}
                {nav}
              </div>
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-16 items-center border-b border-border bg-card px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="inline-flex rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
                aria-label="Open dashboard menu"
                onClick={() => setMobileOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{title}</p>
                <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
              </div>
            </div>
          </div>
          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
