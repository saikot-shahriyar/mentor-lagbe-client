"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import DashboardLoading from "./loading";
import { useAuthSession } from "@/hooks/use-auth-session";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { status } = useAuthSession();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/sign-in");
    }
  }, [status, router]);

  if (status === "loading") {
    return <DashboardLoading />;
  }

  if (status === "unauthenticated") {
    return <DashboardLoading />;
  }

  return <>{children}</>;
}
