"use client";
import DashboardShell from "@/components/DashboardShell";
import ProfileForm from "@/components/ProfileForm";

export default function SellerProfilePage() {
  return (
    <DashboardShell role="seller" title="Seller Profile">
      <div className="max-w-3xl"><ProfileForm seller /></div>
    </DashboardShell>
  );
}
