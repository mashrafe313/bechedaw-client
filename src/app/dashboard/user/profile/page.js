"use client";
import DashboardShell from "@/components/DashboardShell";
import ProfileForm from "@/components/ProfileForm";

export default function UserProfilePage() {
  return (
    <DashboardShell role="user" title="Profile Management">
      <div className="max-w-3xl"><ProfileForm /></div>
    </DashboardShell>
  );
}
