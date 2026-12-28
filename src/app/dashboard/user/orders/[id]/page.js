"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { CheckCircle2, Download, PackageCheck } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { ReviewForm, downloadReceipt } from "@/components/Orders";
import { EmptyState, PageSpinner, StatusBadge } from "@/components/Shared";
import { api, taka, formatDate } from "@/lib/api";

const TIMELINE = ["pending", "confirmed", "shipped", "delivered"];

function OrderDetail() {
  const { id } = useParams();
  const params = useSearchParams();
  const [data, setData] = useState(undefined);
  const load = useCallback(() => {
    api.get(`/api/orders/${id}`).then(setData).catch(() => setData(null));
  }, [id]);
  useEffect(load, [load]);
  useEffect(() => {
    if (params.get("payment") === "success") toast.success("Payment successful! Your order is confirmed.");
    if (params.get("payment") === "failed") toast.error("Payment was not completed. You can try again from this page.");
  }, [params]);

  if (data === undefined) return <PageSpinner label="Loading order…" />;
  if (!data) return <EmptyState title="Order not found" message="This order does not exist or belongs to another account." href="/dashboard/user/orders" cta="My Orders" />;
  const { data: order, payment, review } = data;
  const stepIndex = TIMELINE.indexOf(order.status);

  const markDelivered = async () => {
    try {
      const res = await api.patch(`/api/orders/${order._id}/status`, { status: "delivered" });
      toast.success(res.message);
      load();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px] items-start">
      <div className="space-y-6">
        <div className="card bg-base-100 border border-base-300 shadow-sm p-6">
          <div className="flex flex-col sm:flex-row gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={order.listingImage} alt="" className="w-full sm:w-40 h-40 rounded-2xl object-cover" />
            <div>
              <h2 className="text-xl font-extrabold">{order.listingTitle}</h2>
              <p className="opacity-65 text-sm mt-1">Seller: {order.sellerName || order.sellerEmail}</p>
              <p className="opacity-65 text-sm">Ordered {formatDate(order.createdAt)} · Order …{String(order._id).slice(-8)}</p>
              <p className="text-2xl font-extrabold text-primary mt-3">{taka(order.amount)}</p>
              <div className="flex gap-2 mt-3"><StatusBadge status={order.status} /><StatusBadge status={order.paymentStatus} /></div>
            </div>
          </div>
          <ul className="steps steps-horizontal w-full mt-8 text-xs sm:text-sm">
            {TIMELINE.map((step, i) => (
              <li key={step} className={`step capitalize ${i <= stepIndex ? "step-primary" : ""}`}>{step}</li>
            ))}
          </ul>
          {order.shippingAddress && <p className="text-sm opacity-70 mt-5">Shipping to: {order.shippingAddress}</p>}
        </div>

        {order.status === "delivered" && !review && <ReviewForm order={order} onDone={load} />}
        {review && (
          <div className="card bg-base-100 border border-base-300 shadow-sm p-6">
            <h3 className="font-extrabold">Your review</h3>
            <p className="text-accent mt-2">{"★".repeat(review.rating)}<span className="opacity-30">{"★".repeat(5 - review.rating)}</span></p>
            <p className="opacity-85 mt-2">“{review.comment}”</p>
          </div>
        )}
      </div>

      <div className="card bg-base-100 border border-base-300 shadow-sm p-6 space-y-3">
        <h3 className="font-extrabold text-lg">Order actions</h3>
        {order.paymentStatus !== "paid" && order.status !== "cancelled" && (
          <Link href={`/checkout/${order._id}`} className="btn btn-primary w-full">Pay with SSLCommerz</Link>
        )}
        {order.status === "shipped" && (
          <button onClick={markDelivered} className="btn btn-success w-full gap-2"><PackageCheck size={17} /> Mark as Delivered</button>
        )}
        {order.paymentStatus === "paid" && (
          <>
            <p className="flex items-center gap-2 text-success font-semibold"><CheckCircle2 size={18} /> Payment confirmed</p>
            {payment && <p className="text-xs opacity-65 break-all">Transaction: {payment.transactionId}</p>}
            <button onClick={() => downloadReceipt(order, payment)} className="btn btn-outline w-full gap-2">
              <Download size={16} /> Download Receipt (PDF)
            </button>
          </>
        )}
        <Link href="/dashboard/user/orders" className="btn btn-ghost w-full">Back to My Orders</Link>
      </div>
    </div>
  );
}

export default function UserOrderDetailPage() {
  return (
    <DashboardShell role="user" title="Order Details">
      <Suspense fallback={<PageSpinner />}>
        <OrderDetail />
      </Suspense>
    </DashboardShell>
  );
}
