"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { EmptyState } from "@/components/Shared";
import { api, formatDate } from "@/lib/api";

export default function UserReviewsPage() {
  const [reviews, setReviews] = useState(null);
  useEffect(() => {
    api.get("/api/reviews/mine").then((r) => setReviews(r.data || [])).catch(() => setReviews([]));
  }, []);
  return (
    <DashboardShell role="user" title="My Reviews">
      {reviews === null ? <div className="skeleton h-48 w-full" /> : reviews.length === 0 ? (
        <EmptyState title="No reviews yet" message="After an order is delivered, you can review the seller from the order details page." href="/dashboard/user/orders" cta="View My Orders" />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {reviews.map((r) => (
            <div key={r._id} className="card bg-base-100 border border-base-300 shadow-sm p-6">
              <div className="flex gap-1 text-accent">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={17} className={i < r.rating ? "fill-accent" : "opacity-30"} />)}
              </div>
              <p className="opacity-85 mt-3">“{r.comment}”</p>
              <p className="text-sm font-semibold mt-4">{r.listingTitle}</p>
              <p className="text-xs opacity-60">{formatDate(r.createdAt)} · <Link className="link link-primary" href={`/dashboard/user/orders/${r.orderId}`}>View order</Link></p>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
