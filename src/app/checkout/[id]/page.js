"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CreditCard, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { api, taka } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { EmptyState, PageSpinner, PrivateRoute, StatusBadge } from "@/components/Shared";

function Checkout() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [address, setAddress] = useState("");

  useEffect(() => {
    api.get(`/api/orders/${id}`)
      .then((r) => { setOrder(r.data); setAddress(r.data.shippingAddress || user?.address || ""); })
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id, user?.address]);

  if (loading) return <PageSpinner label="Loading checkout…" />;
  if (!order) {
    return <div className="max-w-4xl mx-auto px-4 py-16"><EmptyState title="Order not found" message="This order does not exist or belongs to another account." href="/listings" cta="Browse Listings" /></div>;
  }

  const pay = async () => {
    if (!address.trim()) return toast.error("Please enter your shipping address");
    setPaying(true);
    try {
      const res = await api.post("/api/payments/initiate", { orderId: order._id, shippingAddress: address.trim() });
      toast.success("Redirecting to SSLCommerz secure payment…");
      window.location.href = res.data.gatewayUrl;
    } catch (err) {
      toast.error(err.message);
      setPaying(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <p className="text-primary font-bold uppercase tracking-widest text-sm">Secure checkout</p>
      <h1 className="text-3xl md:text-4xl font-extrabold mt-1">Confirm &amp; Pay</h1>

      <div className="grid gap-6 md:grid-cols-[1fr_360px] mt-8 items-start">
        <div className="card bg-base-100 border border-base-300 shadow-sm p-6">
          <h2 className="font-bold text-lg mb-4">Shipping details</h2>
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Full shipping address</span>
            <textarea
              className="textarea textarea-bordered w-full"
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House, road, area, city, postal code"
              required
            />
          </label>
          <p className="text-sm opacity-65 mt-4 flex gap-2">
            <ShieldCheck size={17} className="text-primary shrink-0" />
            You will be redirected to SSLCommerz to pay by card, mobile banking or internet banking.
            Your order confirms only after server-side payment verification.
          </p>
        </div>

        <div className="card bg-base-100 border border-base-300 shadow-sm p-6">
          <div className="flex gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={order.listingImage} alt="" className="w-20 h-20 rounded-xl object-cover" />
            <div className="min-w-0">
              <p className="font-bold leading-snug line-clamp-2">{order.listingTitle}</p>
              <p className="text-sm opacity-65 mt-1">Seller: {order.sellerName || order.sellerEmail}</p>
              <div className="flex gap-2 mt-2"><StatusBadge status={order.status} /><StatusBadge status={order.paymentStatus} /></div>
            </div>
          </div>
          <div className="divider" />
          <div className="space-y-2 text-sm">
            <p className="flex justify-between"><span className="opacity-70">Item price</span><span>{taka(order.amount)}</span></p>
            <p className="flex justify-between"><span className="opacity-70">Delivery</span><span>Arranged with seller</span></p>
            <p className="flex justify-between text-lg font-extrabold pt-2 border-t border-base-300">
              <span>Total</span><span className="text-primary">{taka(order.amount)}</span>
            </p>
          </div>
          {order.paymentStatus === "paid" ? (
            <Link href={`/dashboard/user/orders/${order._id}`} className="btn btn-success w-full mt-6">Paid — View Order</Link>
          ) : (
            <button onClick={pay} disabled={paying} className="btn btn-primary w-full mt-6 gap-2">
              {paying ? <span className="loading loading-spinner loading-sm" /> : <CreditCard size={18} />}
              {paying ? "Opening gateway…" : `Pay ${taka(order.amount)} with SSLCommerz`}
            </button>
          )}
          <p className="text-xs text-center opacity-55 mt-3">Sandbox gateway for demonstration — no real money moves.</p>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return <PrivateRoute><Checkout /></PrivateRoute>;
}
