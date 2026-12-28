"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, dashboardPath } from "@/context/AuthContext";
import { PageSpinner } from "@/components/Shared";

export default function DashboardRedirectPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!loading) router.replace(user ? dashboardPath(user) : "/login?from=/dashboard");
  }, [loading, user, router]);
  return <PageSpinner label="Opening your dashboard…" />;
}
