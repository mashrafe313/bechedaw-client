"use client";
import { useEffect, useState } from "react";
import { Heart, ShoppingBag, Star, Wallet } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { OrdersTable } from "@/components/Orders";
import { StatCard } from "@/components/Shared";
import { api, taka } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function UserDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get("/api/analytics/user").then((r) => setStats(r.data)).catch(() => setStats({}));
  }, []);
  return (
    <DashboardShell role="user" title={`Welcome, ${user?.name?.split(" ")[0] || "Buyer"} 👋`}>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ShoppingBag} label="Total orders" value={stats?.totalOrders ?? "–"} href="/dashboard/user/orders" />
        <StatCard icon={Wallet} label="Total amount spent" value={stats ? taka(stats.totalSpent) : "–"} />
        <StatCard icon={Heart} label="Wishlist items" value={stats?.wishlistCount ?? "–"} href="/dashboard/user/wishlist" />
        <StatCard icon={Star} label="Reviews written" value={stats?.recentReviews?.length ?? "–"} href="/dashboard/user/reviews" />
      </div>
      <h2 className="text-xl font-extrabold mt-10 mb-4">Recent Orders</h2>
      {stats ? (
        <OrdersTable orders={stats.recentOrders || []} detailBase="/dashboard/user/orders" />
      ) : (
        <div className="skeleton h-48 w-full" />
      )}
      {stats?.recentReviews?.length > 0 && (
        <>
          <h2 className="text-xl font-extrabold mt-10 mb-4">Recent Reviews</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {stats.recentReviews.map((r) => (
              <div key={r._id} className="card bg-base-100 border border-base-300 shadow-sm p-5">
                <p className="text-accent">{"★".repeat(r.rating)}<span className="opacity-30">{"★".repeat(5 - r.rating)}</span></p>
                <p className="opacity-85 mt-2">“{r.comment}”</p>
                <p className="text-xs opacity-60 mt-2">{r.listingTitle}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </DashboardShell>
  );
}
