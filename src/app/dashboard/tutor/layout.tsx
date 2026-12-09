"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

import { DashboardShell, type DashboardNavItem } from "@/components/dashboard/dashboard-shell";
import DashboardLoading from "../loading";
import { useAuthSession } from "@/hooks/use-auth-session";

const tutorNavItems: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/tutor", icon: "overview" },
  { label: "Post Tuition", href: "/dashboard/tutor/post-tuition", icon: "tuitions" },
  { label: "My Tuitions", href: "/dashboard/tutor/my-tuitions", icon: "tuitions" },
  { label: "Applicants", href: "/dashboard/tutor/applicants", icon: "users" },
];

function getTitle(pathname: string): string {
  const item = tutorNavItems.find((n) => n.href === pathname);
  return item?.label ?? "Tutor Dashboard";
}

export default function TutorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, status } = useAuthSession();

  useEffect(() => {
    if (status === "authenticated" && user?.role !== "tutor") {
      toast.error("You do not have access to the tutor dashboard.");
      router.replace("/");
    }
  }, [status, user?.role, router]);

  if (status === "loading") return <DashboardLoading />;
  if (status !== "authenticated" || !user) return <DashboardLoading />;
  if (user.role !== "tutor") return <DashboardLoading />;

  return (
    <DashboardShell
      user={user}
      navItems={tutorNavItems}
      title={getTitle(pathname)}
      sidebarLabel="Tutor"
      subtitle="MentorLagbe Tutor Dashboard"
    >
      {children}
    </DashboardShell>
  );
}
