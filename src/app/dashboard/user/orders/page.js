"use client";
import { useCallback, useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { OrdersTable } from "@/components/Orders";
import { api } from "@/lib/api";

export default function UserOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState("");
  const load = useCallback(() => {
    api.get("/api/orders/mine").then((r) => setOrders(r.data || [])).catch(() => setOrders([]));
  }, []);
  useEffect(load, [load]);
  return (
    <DashboardShell role="user" title="My Orders">
      <div className="flex gap-2 flex-wrap mb-5">
        {["", "pending", "confirmed", "shipped", "delivered", "cancelled"].map((value) => (
          <button key={value || "all"} onClick={() => setFilter(value)} className={`btn btn-sm capitalize ${filter === value ? "btn-primary" : "btn-outline"}`}>
            {value || "All orders"}
          </button>
        ))}
      </div>
      {orders === null ? <div className="skeleton h-64 w-full" /> : (
        <OrdersTable orders={orders.filter((o) => !filter || o.status === filter)} detailBase="/dashboard/user/orders" onChanged={load} />
      )}
    </DashboardShell>
  );
}
