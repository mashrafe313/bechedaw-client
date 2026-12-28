"use client";
import { useEffect, useState } from "react";
import { Eye, Package, Tags, Truck, Wallet } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { CategoryBarChart, StatusPieChart, TrendChart } from "@/components/Charts";
import { StatCard, StatusBadge } from "@/components/Shared";
import { api, taka, formatDate } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function SellerDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get("/api/analytics/seller").then((r) => setStats(r.data)).catch(() => setStats({}));
  }, []);
  return (
    <DashboardShell role="seller" title={`Seller Overview — ${user?.businessName || user?.name || ""}`}>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Tags} label={`Listings (${stats?.listingsByStatus?.approved || 0} active · ${stats?.listingsByStatus?.pending || 0} pending · ${stats?.listingsByStatus?.sold || 0} sold)`} value={stats?.totalListings ?? "–"} href="/dashboard/seller/listings" />
        <StatCard icon={Package} label="Orders received" value={stats?.totalOrders ?? "–"} href="/dashboard/seller/sales" />
        <StatCard icon={Wallet} label="Total sales revenue" value={stats ? taka(stats.totalRevenue) : "–"} />
        <StatCard icon={Truck} label="Pending shipments" value={stats?.pendingShipments ?? "–"} href="/dashboard/seller/sales" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2 mt-8">
        <TrendChart title="Monthly sales (orders)" data={stats?.monthlySales} />
        <StatusPieChart title="Listing status distribution" data={stats?.listingsByStatus} />
        <CategoryBarChart title="My listings by category" data={stats?.categories} />
        <div className="card bg-base-100 border border-base-300 shadow-sm p-5">
          <h3 className="font-extrabold mb-4 flex items-center gap-2"><Eye size={18} className="text-primary" /> Recent Orders</h3>
          {stats?.recentOrders?.length ? (
            <ul className="space-y-3">
              {stats.recentOrders.map((o) => (
                <li key={o._id} className="flex items-center justify-between gap-3 border-b border-base-200 pb-3 last:border-0">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{o.listingTitle}</p>
                    <p className="text-xs opacity-60">{o.buyerName || o.buyerEmail} · {formatDate(o.createdAt)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold">{taka(o.amount)}</p>
                    <StatusBadge status={o.status} />
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="opacity-60 py-10 text-center">No orders yet — share your listings to get your first sale.</p>}
        </div>
      </div>
    </DashboardShell>
  );
}
