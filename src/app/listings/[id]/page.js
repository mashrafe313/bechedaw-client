"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BadgeCheck, Eye, Heart, MapPin, Share2, ShieldCheck, ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";
import { api, taka, formatDate } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { ConditionBadge, EmptyState, PageSpinner } from "@/components/Shared";

export default function ListingDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, setUser } = useAuth();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    api.get(`/api/listings/${id}`)
      .then((r) => { setListing(r.data); setReviews(r.reviews || []); })
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageSpinner label="Loading listing…" />;
  if (!listing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState title="Listing not found" message="This item may have been sold, removed, or is still awaiting approval." href="/listings" cta="Browse Listings" />
      </div>
    );
  }

  const saved = user?.wishlist?.includes(String(listing._id));
  const isOwner = user?.email === listing.sellerEmail;
  const average = reviews.length
    ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
    : null;

  const toggleWishlist = async () => {
    if (!user) return router.push(`/login?from=/listings/${id}`);
    try {
      const res = await api.post("/api/listings/wishlist/toggle", { listingId: listing._id });
      toast.success(res.message);
      setUser((prev) => prev && {
        ...prev,
        wishlist: res.data.saved
          ? [...(prev.wishlist || []), String(listing._id)]
          : (prev.wishlist || []).filter((x) => x !== String(listing._id)),
      });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const buyNow = async () => {
    if (!user) return router.push(`/login?from=/listings/${id}`);
    setBuying(true);
    try {
      const res = await api.post("/api/orders", { listingId: listing._id });
      toast.success("Order created — complete your secure payment");
      router.push(`/checkout/${res.data._id}`);
    } catch (err) {
      toast.error(err.message);
      setBuying(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-sm breadcrumbs mb-6">
        <ul>
          <li><Link href="/">Home</Link></li>
          <li><Link href="/listings">Listings</Link></li>
          <li><Link href={`/listings?category=${encodeURIComponent(listing.category)}`}>{listing.category}</Link></li>
          <li className="truncate max-w-56">{listing.title}</li>
        </ul>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="min-w-0 w-full">
          <figure className="rounded-3xl overflow-hidden border border-base-300 shadow-sm w-full max-w-full h-72 sm:h-[420px] m-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={listing.images?.[activeImage]} alt={listing.title} className="block h-full w-full max-w-full object-cover object-center" />
          </figure>
          {listing.images?.length > 1 && (
            <div className="flex gap-3 mt-3">
              {listing.images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-20 shrink-0 rounded-xl overflow-hidden border-2 ${i === activeImage ? "border-primary" : "border-transparent"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-primary">{listing.category}</span>
            <ConditionBadge condition={listing.condition} />
            {listing.status === "sold" && <span className="badge badge-neutral">Sold</span>}
            {listing.isFeatured && <span className="badge badge-accent">Featured</span>}
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold mt-4 leading-tight">{listing.title}</h1>
          <p className="flex flex-wrap gap-x-5 gap-y-1 opacity-70 mt-3 text-sm">
            <span className="flex items-center gap-1"><MapPin size={15} /> {listing.location}</span>
            <span className="flex items-center gap-1"><Eye size={15} /> {listing.views || 0} views</span>
            <span>Posted {formatDate(listing.createdAt)}</span>
          </p>
          <p className="text-4xl font-extrabold text-primary mt-6">{taka(listing.price)}</p>
          <p className="opacity-85 leading-relaxed mt-5 whitespace-pre-line">{listing.description}</p>

          <div className="card bg-base-100 border border-base-300 shadow-sm p-5 mt-7 flex flex-row items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(listing.sellerName || "Seller")}&background=059669&color=fff&size=150`} alt="" className="w-14 h-14 rounded-full" />
            <div className="flex-1 min-w-0">
              <p className="font-bold flex items-center gap-1.5">
                {listing.sellerName || "Verified Seller"} <BadgeCheck size={17} className="text-primary" />
              </p>
              <p className="text-sm opacity-70">
                {average ? `★ ${average} · ${reviews.length} review${reviews.length === 1 ? "" : "s"}` : "New seller — no reviews yet"}
              </p>
            </div>
            <span className="badge badge-success badge-outline gap-1"><ShieldCheck size={13} /> Verified</span>
          </div>

          <div className="flex flex-wrap gap-3 mt-7">
            <button
              onClick={buyNow}
              disabled={buying || listing.status === "sold" || isOwner}
              className="btn btn-primary btn-lg flex-1 min-w-48 gap-2"
            >
              {buying ? <span className="loading loading-spinner loading-sm" /> : <ShoppingBag size={19} />}
              {listing.status === "sold" ? "Sold Out" : isOwner ? "Your Listing" : "Buy Now"}
            </button>
            <button
              onClick={async () => {
                const url = window.location.href;
                if (navigator.share) { try { await navigator.share({ title: listing.title, url }); } catch { /* dismissed */ } }
                else { await navigator.clipboard.writeText(url); toast.success("Listing link copied"); }
              }}
              className="btn btn-outline btn-lg gap-2"
            >
              <Share2 size={19} /> Share
            </button>
            <button onClick={toggleWishlist} className="btn btn-outline btn-lg gap-2">
              <Heart size={19} className={saved ? "fill-error text-error" : ""} />
              {saved ? "Saved" : "Save"}
            </button>
          </div>
          <div className="alert bg-base-100 border border-base-300 mt-6 text-sm">
            <ShieldCheck size={18} className="text-primary shrink-0" />
            <span><strong>Stay safe:</strong> inspect the item on delivery, keep payment inside Bechedaw checkout, and never share OTPs or advance payments outside the platform.</span>
          </div>
          <p className="text-sm opacity-65 mt-4 flex items-center gap-2">
            <ShieldCheck size={16} className="text-primary" />
            Secure SSLCommerz checkout · payment verified server-side · order tracked in your dashboard
          </p>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="text-2xl font-extrabold mb-6">Seller Reviews</h2>
        {reviews.length === 0 ? (
          <p className="opacity-70">No reviews for this seller yet. Reviews appear after completed deliveries.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r) => (
              <figure key={r._id} className="card bg-base-100 border border-base-300 shadow-sm p-6">
                <div className="flex gap-1 text-accent">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} className={i < r.rating ? "fill-accent" : "opacity-30"} />
                  ))}
                </div>
                <blockquote className="opacity-85 mt-3">“{r.comment}”</blockquote>
                <figcaption className="text-sm font-semibold mt-4">{r.reviewerName}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
