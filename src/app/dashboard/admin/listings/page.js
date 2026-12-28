"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Check, Search, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { ConfirmModal, EmptyState, StatusBadge } from "@/components/Shared";
import { api, taka, formatDate } from "@/lib/api";

function AdminListings() {
  const params = useSearchParams();
  const [listings, setListings] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(params.get("status") || "");
  const [sort, setSort] = useState("newest");
  const [toRemove, setToRemove] = useState(null);

  const load = useCallback(() => {
    const qs = new URLSearchParams(Object.entries({ search, status, sort }).filter(([, v]) => v)).toString();
    api.get(`/api/admin/listings${qs ? `?${qs}` : ""}`).then((r) => setListings(r.data || [])).catch(() => setListings([]));
  }, [search, status, sort]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const update = async (listing, patch) => {
    try {
      const res = await api.patch(`/api/admin/listings/${listing._id}`, patch);
      toast.success(res.message);
      load();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <DashboardShell role="admin" title="Manage Listings">
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <label className="input input-bordered flex items-center gap-2 flex-1">
          <Search size={16} className="opacity-60" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search listings…" className="grow" />
        </label>
        <select className="select select-bordered" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {["pending", "approved", "rejected", "sold"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
        <select className="select select-bordered" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option><option value="popular">Most viewed</option>
          <option value="price-low">Price low → high</option><option value="price-high">Price high → low</option>
        </select>
      </div>

      {listings === null ? <div className="skeleton h-64 w-full" /> : listings.length === 0 ? (
        <EmptyState title="No listings found" message="No listings match the current filters." />
      ) : (
        <div className="card bg-base-100 border border-base-300 shadow-sm overflow-x-auto">
          <table className="table min-w-[920px]">
            <thead><tr><th>Listing</th><th>Seller</th><th>Price</th><th>Status</th><th>Created</th><th className="text-right">Moderation</th></tr></thead>
            <tbody>
              {listings.map((l) => (
                <tr key={l._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.images?.[0]} alt="" className="w-14 h-14 rounded-xl object-cover" />
                      <div><p className="font-semibold line-clamp-1 max-w-64">{l.title}</p><p className="text-xs opacity-60">{l.category} · {l.location} · {l.views || 0} views</p></div>
                    </div>
                  </td>
                  <td><p className="font-medium">{l.sellerName || "Seller"}</p><p className="text-xs opacity-60">{l.sellerEmail}</p></td>
                  <td className="font-bold">{taka(l.price)}</td>
                  <td><StatusBadge status={l.status} />{l.isFeatured && <span className="badge badge-accent ml-1">Featured</span>}</td>
                  <td>{formatDate(l.createdAt)}</td>
                  <td>
                    <div className="flex justify-end gap-1.5 flex-wrap">
                      <Link href={`/listings/${l._id}`} className="btn btn-ghost btn-xs">View</Link>
                      {l.status === "pending" && (
                        <>
                          <button className="btn btn-success btn-xs gap-1" onClick={() => update(l, { status: "approved" })}><Check size={13} /> Approve</button>
                          <button className="btn btn-outline btn-error btn-xs gap-1" onClick={() => update(l, { status: "rejected" })}><X size={13} /> Reject</button>
                        </>
                      )}
                      <button className="btn btn-outline btn-xs gap-1" onClick={() => update(l, { isFeatured: !l.isFeatured })}>
                        <Star size={13} className={l.isFeatured ? "fill-accent text-accent" : ""} /> {l.isFeatured ? "Unfeature" : "Feature"}
                      </button>
                      <button className="btn btn-outline btn-error btn-xs gap-1" onClick={() => setToRemove(l)}><Trash2 size={13} /> Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmModal
        open={Boolean(toRemove)}
        title="Remove this listing?"
        message={`"${toRemove?.title}" will be removed from the marketplace.`}
        confirmLabel="Remove Listing"
        onConfirm={async () => { await update(toRemove, { status: "deleted" }); setToRemove(null); }}
        onClose={() => setToRemove(null)}
      />
    </DashboardShell>
  );
}

export default function AdminListingsPage() {
  return (
    <Suspense fallback={<div className="skeleton h-64 w-full m-8" />}>
      <AdminListings />
    </Suspense>
  );
}
