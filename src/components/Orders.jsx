"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Star } from "lucide-react";
import { toast } from "sonner";
import { api, taka, formatDate } from "@/lib/api";
import { EmptyState, StatusBadge } from "./Shared";

export async function downloadReceipt(order, payment) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.text("Bechedaw.com — Payment Receipt", 20, 25);
  doc.setFontSize(12);
  const lines = [
    `Order ID: ${order._id}`,
    `Item: ${order.listingTitle}`,
    `Buyer: ${order.buyerName || order.buyerEmail}`,
    `Seller: ${order.sellerName || order.sellerEmail}`,
    `Amount: BDT ${Number(order.amount).toLocaleString()}`,
    `Payment status: ${order.paymentStatus}`,
    `Order status: ${order.status}`,
    payment ? `Transaction ID: ${payment.transactionId}` : "Transaction ID: —",
    payment ? `Method: ${payment.method}` : "",
    `Date: ${formatDate(order.createdAt)}`,
    "",
    "Thank you for shopping with Bechedaw.com",
  ].filter(Boolean);
  lines.forEach((line, i) => doc.text(line, 20, 45 + i * 10));
  doc.save(`bechedaw-receipt-${order._id}.pdf`);
}

export function OrdersTable({ orders, detailBase, onChanged, showSeller = false }) {
  const [busyId, setBusyId] = useState(null);

  const act = async (order, status) => {
    setBusyId(order._id);
    try {
      const res = await api.patch(`/api/orders/${order._id}/status`, { status });
      toast.success(res.message);
      onChanged?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  if (!orders?.length) {
    return (
      <EmptyState
        title="No orders yet"
        message="When you buy something on Bechedaw, your orders and payment status will appear here."
        href="/listings"
        cta="Browse Listings"
      />
    );
  }

  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm overflow-x-auto">
      <table className="table min-w-[820px]">
        <thead>
          <tr>
            <th>Item</th><th>Order ID</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th><th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order._id}>
              <td>
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={order.listingImage} alt="" className="w-12 h-12 rounded-lg object-cover" />
                  <div className="min-w-0">
                    <p className="font-semibold line-clamp-1 max-w-56">{order.listingTitle}</p>
                    <p className="text-xs opacity-60">{showSeller ? `Buyer: ${order.buyerName || order.buyerEmail}` : `Seller: ${order.sellerName || order.sellerEmail}`}</p>
                  </div>
                </div>
              </td>
              <td className="font-mono text-xs">…{String(order._id).slice(-8)}</td>
              <td className="font-bold">{taka(order.amount)}</td>
              <td><StatusBadge status={order.paymentStatus} /></td>
              <td><StatusBadge status={order.status} /></td>
              <td>{formatDate(order.createdAt)}</td>
              <td>
                <div className="flex justify-end gap-2 flex-wrap">
                  <Link href={`${detailBase}/${order._id}`} className="btn btn-ghost btn-xs">Details</Link>
                  {order.paymentStatus !== "paid" && order.status !== "cancelled" && !showSeller && (
                    <Link href={`/checkout/${order._id}`} className="btn btn-primary btn-xs">Pay Now</Link>
                  )}
                  {order.status === "shipped" && !showSeller && (
                    <button className="btn btn-success btn-xs" disabled={busyId === order._id} onClick={() => act(order, "delivered")}>
                      Mark Delivered
                    </button>
                  )}
                  {order.paymentStatus === "paid" && (
                    <button className="btn btn-outline btn-xs gap-1" onClick={() => downloadReceipt(order)}>
                      <Download size={13} /> Receipt
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ReviewForm({ order, onDone }) {
  const [rating, setRating] = useState(5);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const comment = new FormData(e.currentTarget).get("comment").trim();
    setBusy(true);
    try {
      const res = await api.post("/api/reviews", { orderId: order._id, rating, comment });
      toast.success(res.message);
      onDone?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="card bg-base-100 border border-base-300 shadow-sm p-6">
      <h3 className="font-extrabold text-lg">Leave a review for the seller</h3>
      <div className="flex gap-1 mt-4">
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} type="button" onClick={() => setRating(value)} aria-label={`${value} stars`}>
            <Star size={30} className={value <= rating ? "fill-accent text-accent" : "opacity-30"} />
          </button>
        ))}
      </div>
      <textarea
        name="comment" required rows={3}
        className="textarea textarea-bordered w-full mt-4"
        placeholder="How was the item and the seller's service?"
      />
      <button className="btn btn-primary mt-4" disabled={busy}>
        {busy ? <span className="loading loading-spinner loading-sm" /> : "Submit Review"}
      </button>
    </form>
  );
}
