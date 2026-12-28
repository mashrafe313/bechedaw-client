"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart, MapPin } from "lucide-react";
import { toast } from "sonner";
import { useAuth, dashboardPath } from "@/context/AuthContext";
import { api, taka } from "@/lib/api";

export function PageSpinner({ label = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center py-32 gap-4">
      <span className="loading loading-spinner loading-lg text-primary" />
      <p className="opacity-70">{label}</p>
    </div>
  );
}

export function PrivateRoute({ children, roles, requireApprovedSeller = false }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const forbidden =
    user &&
    ((roles && !roles.includes(user.role)) ||
      (requireApprovedSeller && user.role === "seller" && user.sellerStatus !== "approved"));

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?from=${encodeURIComponent(pathname)}`);
  }, [loading, user, pathname, router]);

  if (loading) return <PageSpinner label="Checking your session…" />;
  if (!user) return <PageSpinner label="Redirecting to login…" />;
  if (forbidden && requireApprovedSeller && user.role === "seller") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Seller approval pending</h1>
        <p className="opacity-70 mt-3">
          Your seller account is <span className="badge badge-warning">{user.sellerStatus || "pending"}</span>.
          Once an admin approves it, your seller dashboard and listing tools will unlock.
        </p>
        <div className="flex justify-center gap-3 mt-8">
          <Link href="/dashboard/user" className="btn btn-primary">Go to my dashboard</Link>
          <Link href="/listings" className="btn btn-ghost">Browse listings</Link>
        </div>
      </div>
    );
  }
  if (forbidden) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <p className="text-6xl font-bold text-primary">403</p>
        <h1 className="text-3xl font-bold mt-2">Unauthorized access</h1>
        <p className="opacity-70 mt-3">Your {user.role} account does not have permission to view this page.</p>
        <Link href={dashboardPath(user)} className="btn btn-primary mt-8">Go to my dashboard</Link>
      </div>
    );
  }
  return children;
}

export function StatusBadge({ status }) {
  const map = {
    pending: "badge-warning",
    approved: "badge-success",
    active: "badge-success",
    confirmed: "badge-info",
    shipped: "badge-secondary",
    delivered: "badge-success",
    sold: "badge-neutral",
    rejected: "badge-error",
    cancelled: "badge-error",
    refunded: "badge-error",
    paid: "badge-success",
    unpaid: "badge-warning",
    failed: "badge-error",
    deleted: "badge-ghost",
  };
  return <span className={`badge ${map[status] || "badge-ghost"} capitalize`}>{status}</span>;
}

export function ConditionBadge({ condition }) {
  const map = {
    new: "badge-success",
    "like-new": "badge-info",
    used: "badge-warning",
    refurbished: "badge-secondary",
  };
  return <span className={`badge ${map[condition] || "badge-ghost"} capitalize`}>{condition?.replace("-", " ")}</span>;
}

export function ListingCard({ listing }) {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const saved = user?.wishlist?.includes(String(listing._id));

  const toggleWishlist = async (e) => {
    e.preventDefault();
    if (!user) {
      router.push("/login?from=/listings");
      return;
    }
    try {
      const res = await api.post("/api/listings/wishlist/toggle", { listingId: listing._id });
      toast.success(res.message);
      setUser((prev) =>
        prev
          ? {
              ...prev,
              wishlist: res.data.saved
                ? [...(prev.wishlist || []), String(listing._id)]
                : (prev.wishlist || []).filter((id) => id !== String(listing._id)),
            }
          : prev
      );
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <article className="card bg-base-100 border border-base-300 shadow-sm hover:shadow-xl hover:-translate-y-1 transition overflow-hidden flex flex-col">
      <figure className="relative h-48 shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={listing.images?.[0]} alt={listing.title} className="h-full w-full object-cover" />
        <span className="absolute top-3 left-3"><ConditionBadge condition={listing.condition} /></span>
        {listing.isFeatured && <span className="badge badge-accent absolute bottom-3 left-3">Featured</span>}
        <button
          onClick={toggleWishlist}
          aria-label="Save to wishlist"
          className="btn btn-circle btn-sm absolute top-3 right-3 bg-base-100/90 border-none shadow"
        >
          <Heart size={16} className={saved ? "fill-error text-error" : ""} />
        </button>
      </figure>
      <div className="card-body p-5 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">{listing.category}</p>
        <h3 className="font-bold leading-snug line-clamp-2 min-h-12">{listing.title}</h3>
        <p className="text-sm opacity-70 line-clamp-2">{listing.description}</p>
        <p className="flex items-center gap-1 text-sm opacity-70 mt-1">
          <MapPin size={14} /> {listing.location}
        </p>
        <div className="flex items-center justify-between mt-auto pt-3">
          <p className="text-xl font-extrabold text-primary">{taka(listing.price)}</p>
          <Link href={`/listings/${listing._id}`} className="btn btn-primary btn-sm">View Details</Link>
        </div>
      </div>
    </article>
  );
}

export function ListingGridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card bg-base-100 border border-base-300 p-0 overflow-hidden">
          <div className="skeleton h-48 w-full rounded-none" />
          <div className="p-5 space-y-3">
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-6 w-full" />
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton h-9 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, message, href, cta }) {
  return (
    <div className="text-center py-20 card bg-base-100 border border-dashed border-base-300 px-6">
      <p className="text-5xl">🧺</p>
      <h3 className="text-2xl font-bold mt-4">{title}</h3>
      <p className="opacity-70 mt-2 max-w-md mx-auto">{message}</p>
      {href && cta && <Link href={href} className="btn btn-primary mt-6">{cta}</Link>}
    </div>
  );
}

export function ConfirmModal({ open, title, message, confirmLabel = "Confirm", onConfirm, onClose, danger = true }) {
  if (!open) return null;
  return (
    <div className="modal modal-open" role="dialog">
      <div className="modal-box">
        <h3 className="font-bold text-lg">{title}</h3>
        <p className="py-4 opacity-80">{message}</p>
        <div className="modal-action">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className={`btn ${danger ? "btn-error" : "btn-primary"}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
      <button className="modal-backdrop" onClick={onClose} aria-label="Close" />
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, href }) {
  const inner = (
    <>
      <span className="bg-primary/10 text-primary rounded-2xl p-3 w-fit"><Icon size={24} /></span>
      <p className="text-3xl font-extrabold mt-4">{value}</p>
      <p className="opacity-70 mt-1">{label}</p>
    </>
  );
  const cls = "card bg-base-100 border border-base-300 shadow-sm p-6";
  return href ? (
    <Link href={href} className={`${cls} hover:border-primary transition`}>{inner}</Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
