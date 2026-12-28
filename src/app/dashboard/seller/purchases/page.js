"use client";
import { useCallback, useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { OrdersTable } from "@/components/Orders";
import { api } from "@/lib/api";

export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState(null);
  const load = useCallback(() => {
    api.get("/api/orders/mine").then((r) => setOrders(r.data || [])).catch(() => setOrders([]));
  }, []);
  useEffect(load, [load]);
  return (
    <DashboardShell role="seller" title="My Purchases">
      <p className="opacity-70 mb-5">Sellers are buyers too — track everything you have purchased here.</p>
      {orders === null ? <div className="skeleton h-64 w-full" /> : (
        <OrdersTable orders={orders} detailBase="/dashboard/user/orders" onChanged={load} />
      )}
    </DashboardShell>
  );
}
