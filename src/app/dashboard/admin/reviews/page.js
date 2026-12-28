"use client";
import { useCallback, useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { ConfirmModal, EmptyState } from "@/components/Shared";
import { api, formatDate } from "@/lib/api";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const load = useCallback(() => {
    api.get("/api/admin/reviews").then((r) => setReviews(r.data || [])).catch(() => setReviews([]));
  }, []);
  useEffect(load, [load]);

  const remove = async () => {
    try {
      const res = await api.delete(`/api/admin/reviews/${toDelete._id}`);
      toast.success(res.message);
      setToDelete(null);
      load();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <DashboardShell role="admin" title="Manage Reviews">
      {reviews === null ? <div className="skeleton h-64 w-full" /> : reviews.length === 0 ? (
        <EmptyState title="No reviews yet" message="Buyer reviews will appear here for moderation." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {reviews.map((r) => (
            <div key={r._id} className="card bg-base-100 border border-base-300 shadow-sm p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-1 text-accent">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={16} className={i < r.rating ? "fill-accent" : "opacity-30"} />)}
                </div>
                <button className="btn btn-outline btn-error btn-xs gap-1" onClick={() => setToDelete(r)}><Trash2 size={13} /> Remove</button>
              </div>
              <p className="opacity-85 mt-3">“{r.comment}”</p>
              <p className="text-sm font-semibold mt-4">{r.reviewerName}</p>
              <p className="text-xs opacity-60">{r.listingTitle} · seller {r.sellerEmail} · {formatDate(r.createdAt)}</p>
            </div>
          ))}
        </div>
      )}
      <ConfirmModal
        open={Boolean(toDelete)}
        title="Remove this review?"
        message="This review will be permanently removed from the platform."
        confirmLabel="Remove Review"
        onConfirm={remove}
        onClose={() => setToDelete(null)}
      />
    </DashboardShell>
  );
}
