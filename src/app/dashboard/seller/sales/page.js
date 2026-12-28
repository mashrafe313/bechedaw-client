"use client";
import { useCallback, useEffect, useState } from "react";
import { Truck } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { EmptyState, StatusBadge } from "@/components/Shared";
import { api, taka, formatDate } from "@/lib/api";

export default function SellerSalesPage() {
  const [orders, setOrders] = useState(null);
  const load = useCallback(() => {
    api.get("/api/orders/sales").then((r) => setOrders(r.data || [])).catch(() => setOrders([]));
  }, []);
  useEffect(load, [load]);

  const act = async (order, status) => {
    try {
      const res = await api.patch(`/api/orders/${order._id}/status`, { status });
      toast.success(res.message);
      load();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <DashboardShell role="seller" title="My Sales">
      {orders === null ? <div className="skeleton h-64 w-full" /> : orders.length === 0 ? (
        <EmptyState title="No sales yet" message="Orders for your listings will appear here with buyer details and shipping actions." href="/dashboard/seller/listings/create" cta="Create a Listing" />
      ) : (
        <div className="card bg-base-100 border border-base-300 shadow-sm overflow-x-auto">
          <table className="table min-w-[860px]">
            <thead><tr><th>Item</th><th>Buyer</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={o.listingImage} alt="" className="w-12 h-12 rounded-lg object-cover" />
                      <p className="font-semibold line-clamp-1 max-w-52">{o.listingTitle}</p>
                    </div>
                  </td>
                  <td><p className="font-medium">{o.buyerName || "Buyer"}</p><p className="text-xs opacity-60">{o.buyerEmail}</p></td>
                  <td className="font-bold">{taka(o.amount)}</td>
                  <td><StatusBadge status={o.paymentStatus} /></td>
                  <td><StatusBadge status={o.status} /></td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      {o.status === "confirmed" && (
                        <button onClick={() => act(o, "shipped")} className="btn btn-primary btn-xs gap-1"><Truck size={13} /> Mark Shipped</button>
                      )}
                      {o.status === "shipped" && (
                        <button onClick={() => act(o, "delivered")} className="btn btn-success btn-xs">Mark Delivered</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
