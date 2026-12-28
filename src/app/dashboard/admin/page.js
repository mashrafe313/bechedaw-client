"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ShieldCheck, Tags, Users, Wallet } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { CategoryBarChart, StatusPieChart, TrendChart } from "@/components/Charts";
import { StatCard } from "@/components/Shared";
import { api, taka } from "@/lib/api";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get("/api/analytics/admin").then((r) => setStats(r.data)).catch(() => setStats({}));
  }, []);
  return (
    <DashboardShell role="admin" title="Platform Overview">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={Users} label="Total users" value={stats?.totalUsers ?? "–"} href="/dashboard/admin/users" />
        <StatCard icon={ShieldCheck} label={`Sellers (${stats?.pendingSellers || 0} pending)`} value={stats?.totalSellers ?? "–"} href="/dashboard/admin/sellers" />
        <StatCard icon={Tags} label="Total listings" value={stats?.totalListings ?? "–"} href="/dashboard/admin/listings" />
        <StatCard icon={Package} label="Total orders" value={stats?.totalOrders ?? "–"} href="/dashboard/admin/orders" />
        <StatCard icon={Wallet} label="Total revenue" value={stats ? taka(stats.totalRevenue) : "–"} href="/dashboard/admin/transactions" />
      </div>
      {((stats?.listingsByStatus?.pending || 0) > 0 || (stats?.pendingSellers || 0) > 0) && (
        <div className="alert alert-warning mt-8 shadow-sm">
          <ShieldCheck size={20} />
          <span>
            <strong>Moderation waiting:</strong> {stats?.listingsByStatus?.pending || 0} listing(s) and {stats?.pendingSellers || 0} seller(s) need review.
          </span>
          <span className="flex gap-2">
            <Link href="/dashboard/admin/listings?status=pending" className="btn btn-sm">Review Listings</Link>
            <Link href="/dashboard/admin/sellers" className="btn btn-sm btn-outline">Review Sellers</Link>
          </span>
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-2 mt-8">
        <TrendChart title="Monthly orders" data={stats?.monthlyOrders} />
        <TrendChart title="Monthly revenue (BDT)" data={stats?.monthlyRevenue} dataKey="amount" color="#b45309" />
        <TrendChart title="Monthly new listings" data={stats?.monthlyListings} color="#2563eb" />
        <StatusPieChart title="Listing status distribution" data={stats?.listingsByStatus} />
        <CategoryBarChart title="Most popular categories" data={stats?.popularCategories} />
        <StatusPieChart title="Order status distribution" data={stats?.ordersByStatus} />
      </div>
    </DashboardShell>
  );
}
