"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { DashboardShell, type DashboardNavItem } from "@/components/dashboard/dashboard-shell";
import DashboardLoading from "../loading";
import { useAuthSession } from "@/hooks/use-auth-session";
import { signOut } from "@/lib/auth-client";

const studentNavItems: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/student", icon: "overview" },
  { label: "My Applications", href: "/dashboard/student/my-applications", icon: "applications" },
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
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    if (status === "authenticated" && user?.role !== "student") {
      toast.error("You do not have access to the student dashboard.");
      router.replace("/");
    }
  }, [status, user?.role, router]);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      const { error } = await signOut();
      if (error) {
        toast.error(error.message || "Unable to sign out.");
        return;
      }
      toast.success("Signed out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to sign out.");
    } finally {
      setIsSigningOut(false);
    }
  };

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
      onSignOut={handleSignOut}
      isSigningOut={isSigningOut}
    >
      {children}
    </DashboardShell>
  );
}
