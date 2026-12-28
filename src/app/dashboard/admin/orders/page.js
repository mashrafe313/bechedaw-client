"use client";
import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { ConfirmModal, EmptyState, StatusBadge } from "@/components/Shared";
import { api, taka, formatDate } from "@/lib/api";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [toRefund, setToRefund] = useState(null);

  const load = useCallback(() => {
    const qs = new URLSearchParams(Object.entries({ search, status, paymentStatus }).filter(([, v]) => v)).toString();
    api.get(`/api/admin/orders${qs ? `?${qs}` : ""}`).then((r) => setOrders(r.data || [])).catch(() => setOrders([]));
  }, [search, status, paymentStatus]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const refund = async () => {
    try {
      const res = await api.patch(`/api/orders/${toRefund._id}/status`, { status: "refunded" });
      toast.success(res.message);
      setToRefund(null);
      load();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <DashboardShell role="admin" title="Manage Orders">
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <label className="input input-bordered flex items-center gap-2 flex-1">
          <Search size={16} className="opacity-60" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order ID, item, buyer or seller…" className="grow" />
        </label>
        <select className="select select-bordered" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All order statuses</option>
          {["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
        <select className="select select-bordered" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
          <option value="">All payment statuses</option>
          {["unpaid", "paid", "failed", "refunded"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>
      {orders === null ? <div className="skeleton h-64 w-full" /> : orders.length === 0 ? (
        <EmptyState title="No orders found" message="No orders match the current filters." />
      ) : (
        <div className="card bg-base-100 border border-base-300 shadow-sm overflow-x-auto">
          <table className="table min-w-[920px]">
            <thead><tr><th>Order</th><th>Buyer</th><th>Seller</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={o.listingImage} alt="" className="w-12 h-12 rounded-lg object-cover" />
                      <div><p className="font-semibold line-clamp-1 max-w-52">{o.listingTitle}</p><p className="text-xs font-mono opacity-60">…{String(o._id).slice(-8)}</p></div>
                    </div>
                  </td>
                  <td><p className="font-medium">{o.buyerName || "Buyer"}</p><p className="text-xs opacity-60">{o.buyerEmail}</p></td>
                  <td><p className="font-medium">{o.sellerName || "Seller"}</p><p className="text-xs opacity-60">{o.sellerEmail}</p></td>
                  <td className="font-bold">{taka(o.amount)}</td>
                  <td><StatusBadge status={o.paymentStatus} /></td>
                  <td><StatusBadge status={o.status} /></td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td>
                    {o.paymentStatus === "paid" && o.status !== "refunded" && (
                      <div className="flex justify-end">
                        <button className="btn btn-outline btn-warning btn-xs" onClick={() => setToRefund(o)}>Refund</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmModal
        open={Boolean(toRefund)}
        title="Refund this order?"
        message={`The order for "${toRefund?.listingTitle}" (${taka(toRefund?.amount)}) will be marked refunded.`}
        confirmLabel="Mark Refunded"
        onConfirm={refund}
        onClose={() => setToRefund(null)}
      />
    </DashboardShell>
  );
}
