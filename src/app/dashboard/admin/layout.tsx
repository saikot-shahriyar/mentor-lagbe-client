"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

import { DashboardShell, type DashboardNavItem } from "@/components/dashboard/dashboard-shell";
import DashboardLoading from "../loading";
import { useAuthSession } from "@/hooks/use-auth-session";

const adminNavItems: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: "overview" },
  { label: "User Management", href: "/dashboard/admin/users", icon: "users" },
  { label: "Tuition Approval", href: "/dashboard/admin/tuitions", icon: "tuitions" },
  { label: "Transactions", href: "/dashboard/admin/transactions", icon: "transactions" },
];

function getTitle(pathname: string): string {
  const item = adminNavItems.find((n) => n.href === pathname);
  return item?.label ?? "Admin Dashboard";
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, status } = useAuthSession();

  useEffect(() => {
    if (status === "authenticated" && user?.role !== "admin") {
      toast.error("You do not have access to the admin dashboard.");
      router.replace("/");
    }
  }, [status, user?.role, router]);

  if (status === "loading") return <DashboardLoading />;
  if (status !== "authenticated" || !user) return <DashboardLoading />;
  if (user.role !== "admin") return <DashboardLoading />;

  return (
    <DashboardShell
      user={user}
      navItems={adminNavItems}
      title={getTitle(pathname)}
    >
      {children}
    </DashboardShell>
  );
}
