"use client";
import DashboardShell from "@/components/DashboardShell";
import BecomeSellerForm from "@/components/BecomeSellerForm";

export default function UserBecomeSellerPage() {
  return (
    <DashboardShell role="user" title="Become a Seller">
      <div className="max-w-3xl"><BecomeSellerForm /></div>
    </DashboardShell>
  );
}
