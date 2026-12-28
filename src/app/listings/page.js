"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api";
import { EmptyState, ListingCard, ListingGridSkeleton } from "@/components/Shared";

const CONDITIONS = ["new", "like-new", "used", "refurbished"];
const LOCATIONS = ["Dhaka", "Chattogram", "Sylhet", "Khulna", "Rajshahi", "Barishal", "Cumilla", "Rangpur", "Mymensingh"];
const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "popular", label: "Most popular" },
];

function Browse() {
  const params = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [listings, setListings] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({
    search: params.get("search") || "",
    category: params.get("category") || "",
    condition: "",
    location: "",
    minPrice: "",
    maxPrice: "",
    sort: "newest",
    page: 1,
  });

  useEffect(() => {
    api.get("/api/categories").then((r) => setCategories(r.data || [])).catch(() => {});
  }, []);

  const load = useCallback(async (f) => {
    setListings(null);
    const qs = new URLSearchParams(
      Object.entries({ ...f, limit: 9 }).filter(([, v]) => v !== "" && v !== undefined)
    ).toString();
    try {
      const res = await api.get(`/api/listings?${qs}`);
      setListings(res.data || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      setListings([]);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(filters), 250);
    return () => clearTimeout(t);
  }, [filters, load]);

  const update = (patch) => setFilters((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }));
  const reset = () =>
    setFilters({ search: "", category: "", condition: "", location: "", minPrice: "", maxPrice: "", sort: "newest", page: 1 });

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <p className="text-primary font-bold uppercase tracking-widest text-sm">Marketplace</p>
      <h1 className="text-3xl md:text-4xl font-extrabold mt-1">Browse Listings</h1>
      <p className="opacity-70 mt-2">
        {pagination.total} approved {pagination.total === 1 ? "item" : "items"} from verified community sellers.
      </p>

      <div className="card bg-base-100 border border-base-300 shadow-sm p-5 mt-8">
        <div className="flex items-center gap-2 font-bold mb-4">
          <SlidersHorizontal size={18} className="text-primary" /> Search &amp; filter
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <label className="input input-bordered flex items-center gap-2 lg:col-span-2">
            <Search size={16} className="opacity-60" />
            <input
              value={filters.search}
              onChange={(e) => update({ search: e.target.value })}
              placeholder="Search title or description…"
              className="grow"
            />
          </label>
          <select className="select select-bordered" value={filters.category} onChange={(e) => update({ category: e.target.value })}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
          </select>
          <select className="select select-bordered" value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <select className="select select-bordered" value={filters.condition} onChange={(e) => update({ condition: e.target.value })}>
            <option value="">Any condition</option>
            {CONDITIONS.map((c) => <option key={c} value={c}>{c.replace("-", " ")}</option>)}
          </select>
          <select className="select select-bordered" value={filters.location} onChange={(e) => update({ location: e.target.value })}>
            <option value="">All locations</option>
            {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <input
            type="number" min="0" placeholder="Min price (৳)"
            className="input input-bordered"
            value={filters.minPrice}
            onChange={(e) => update({ minPrice: e.target.value })}
          />
          <input
            type="number" min="0" placeholder="Max price (৳)"
            className="input input-bordered"
            value={filters.maxPrice}
            onChange={(e) => update({ maxPrice: e.target.value })}
          />
        </div>
        <button onClick={reset} className="btn btn-ghost btn-sm gap-2 mt-4 self-start">
          <RotateCcw size={15} /> Reset filters
        </button>
      </div>

      {(filters.search || filters.category || filters.condition || filters.location || filters.minPrice || filters.maxPrice) && (
        <div className="flex flex-wrap items-center gap-2 mt-6">
          <span className="text-sm opacity-65">Active filters:</span>
          {[filters.search, filters.category, filters.condition, filters.location,
            filters.minPrice && `min ৳${filters.minPrice}`, filters.maxPrice && `max ৳${filters.maxPrice}`]
            .filter(Boolean).map((chip) => (
              <span key={chip} className="badge badge-primary badge-outline capitalize">{chip}</span>
            ))}
          <button onClick={reset} className="btn btn-ghost btn-xs">Clear all</button>
        </div>
      )}

      <div className="mt-10">
        {listings === null ? (
          <ListingGridSkeleton />
        ) : listings.length === 0 ? (
          <EmptyState
            title="No listings match your search"
            message="Try a different keyword, widen your price range, or clear the filters to see everything."
            href="/listings"
            cta="Clear and browse all"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => <ListingCard key={listing._id} listing={listing} />)}
          </div>
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex justify-center mt-12">
          <div className="join">
            <button
              className="join-item btn"
              disabled={filters.page <= 1}
              onClick={() => update({ page: filters.page - 1 })}
            >
              «
            </button>
            {Array.from({ length: pagination.totalPages }).map((_, i) => (
              <button
                key={i}
                className={`join-item btn ${filters.page === i + 1 ? "btn-primary" : ""}`}
                onClick={() => update({ page: i + 1 })}
              >
                {i + 1}
              </button>
            ))}
            <button
              className="join-item btn"
              disabled={filters.page >= pagination.totalPages}
              onClick={() => update({ page: filters.page + 1 })}
            >
              »
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ListingsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-16"><ListingGridSkeleton /></div>}>
      <Browse />
    </Suspense>
  );
}
