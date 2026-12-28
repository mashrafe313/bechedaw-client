"use client";
import { useCallback, useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { OrdersTable } from "@/components/Orders";
import { api } from "@/lib/api";

export default function UserOrdersPage() {
  const [orders, setOrders] = useState(null);
  const load = useCallback(() => {
    api.get("/api/orders/mine").then((r) => setOrders(r.data || [])).catch(() => setOrders([]));
  }, []);
  useEffect(load, [load]);
  return (
    <DashboardShell role="user" title="My Orders">
      {orders === null ? <div className="skeleton h-64 w-full" /> : (
        <OrdersTable orders={orders} detailBase="/dashboard/user/orders" onChanged={load} />
      )}
    </DashboardShell>
  );
}
