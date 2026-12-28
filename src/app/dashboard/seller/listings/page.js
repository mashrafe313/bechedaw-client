"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Eye, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { ConfirmModal, EmptyState, StatusBadge } from "@/components/Shared";
import { api, taka, formatDate } from "@/lib/api";

export default function SellerListingsPage() {
  const [listings, setListings] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [filter, setFilter] = useState("");
  const load = useCallback(() => {
    api.get("/api/listings/mine").then((r) => setListings(r.data || [])).catch(() => setListings([]));
  }, []);
  useEffect(load, [load]);

  const remove = async () => {
    try {
      const res = await api.delete(`/api/listings/${toDelete._id}`);
      toast.success(res.message);
      setToDelete(null);
      load();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <DashboardShell role="seller" title="My Listings">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex gap-2 flex-wrap">
          {["", "pending", "approved", "sold", "rejected"].map((value) => (
            <button key={value || "all"} onClick={() => setFilter(value)} className={`btn btn-sm capitalize ${filter === value ? "btn-primary" : "btn-outline"}`}>
              {value || "All"}
            </button>
          ))}
        </div>
        <Link href="/dashboard/seller/listings/create" className="btn btn-primary gap-2"><PlusCircle size={17} /> Create Listing</Link>
      </div>
      {listings === null ? <div className="skeleton h-64 w-full" /> : listings.length === 0 ? (
        <EmptyState title="No listings yet" message="Create your first listing — it will go live after admin approval." href="/dashboard/seller/listings/create" cta="Create Listing" />
      ) : (
        <div className="card bg-base-100 border border-base-300 shadow-sm overflow-x-auto">
          <table className="table min-w-[820px]">
            <thead><tr><th>Listing</th><th>Price</th><th>Status</th><th>Views</th><th>Created</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {listings.filter((l) => !filter || l.status === filter).map((l) => (
                <tr key={l._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.images?.[0]} alt="" className="w-14 h-14 rounded-xl object-cover" />
                      <div><p className="font-semibold line-clamp-1 max-w-64">{l.title}</p><p className="text-xs opacity-60">{l.category} · {l.location}</p></div>
                    </div>
                  </td>
                  <td className="font-bold">{taka(l.price)}</td>
                  <td><StatusBadge status={l.status} />{l.isFeatured && <span className="badge badge-accent ml-1">Featured</span>}</td>
                  <td><span className="flex items-center gap-1"><Eye size={15} /> {l.views || 0}</span></td>
                  <td>{formatDate(l.createdAt)}</td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <Link href={`/listings/${l._id}`} className="btn btn-ghost btn-xs">View</Link>
                      <Link href={`/dashboard/seller/listings/${l._id}/edit`} className="btn btn-outline btn-xs gap-1"><Pencil size={13} /> Edit</Link>
                      <button onClick={() => setToDelete(l)} className="btn btn-outline btn-error btn-xs gap-1"><Trash2 size={13} /> Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmModal
        open={Boolean(toDelete)}
        title="Delete this listing?"
        message={`"${toDelete?.title}" will be removed from the marketplace. Existing orders keep their records.`}
        confirmLabel="Delete Listing"
        onConfirm={remove}
        onClose={() => setToDelete(null)}
      />
    </DashboardShell>
  );
}
