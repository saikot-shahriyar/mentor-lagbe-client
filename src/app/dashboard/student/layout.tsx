"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

import { DashboardShell, type DashboardNavItem } from "@/components/dashboard/dashboard-shell";
import DashboardLoading from "../loading";
import { useAuthSession } from "@/hooks/use-auth-session";

const studentNavItems: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/student", icon: "overview" },
  { label: "My Applications", href: "/dashboard/student/my-applications", icon: "applications" },
  { label: "Saved Tuitions", href: "/dashboard/student/saved-tuitions", icon: "bookmarks" },
];

function getTitle(pathname: string): string {
  const item = studentNavItems.find((n) => n.href === pathname);
  return item?.label ?? "Student Dashboard";
}

export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, status } = useAuthSession();

  useEffect(() => {
    if (status === "authenticated" && user?.role !== "student") {
      toast.error("You do not have access to the student dashboard.");
      router.replace("/");
    }
  }, [status, user?.role, router]);

  if (status === "loading") return <DashboardLoading />;
  if (status !== "authenticated" || !user) return <DashboardLoading />;
  if (user.role !== "student") return <DashboardLoading />;

  return (
    <DashboardShell
      user={user}
      navItems={studentNavItems}
      title={getTitle(pathname)}
      sidebarLabel="Student"
      subtitle="MentorLagbe Student Dashboard"
    >
      {children}
    </DashboardShell>
  );
}
