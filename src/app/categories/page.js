"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { EmptyState } from "@/components/Shared";

export default function CategoriesPage() {
  const [categories, setCategories] = useState(null);
  useEffect(() => {
    api.get("/api/categories").then((r) => setCategories(r.data || [])).catch(() => setCategories([]));
  }, []);
  return (
    <div className="max-w-7xl mx-auto px-4 py-14">
      <p className="text-primary font-bold uppercase tracking-widest text-sm">Marketplace</p>
      <h1 className="text-3xl md:text-4xl font-extrabold mt-1">All Categories</h1>
      <p className="opacity-70 mt-2">Pick a category to see approved listings from verified sellers.</p>
      {categories === null ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mt-10">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-56 w-full" />)}
        </div>
      ) : categories.length === 0 ? (
        <div className="mt-10"><EmptyState title="No categories yet" message="Categories will appear here once the admin adds them." href="/listings" cta="Browse Listings" /></div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mt-10">
          {categories.map((cat) => (
            <Link key={cat._id} href={`/listings?category=${encodeURIComponent(cat.name)}`}
              className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden hover:shadow-xl hover:-translate-y-1 transition group">
              <figure className="h-40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cat.image} alt={cat.name} className="h-full w-full object-cover group-hover:scale-105 transition duration-500" />
              </figure>
              <div className="card-body p-5">
                <h2 className="font-extrabold text-lg">{cat.name}</h2>
                <p className="text-sm opacity-70 line-clamp-2">{cat.description}</p>
                <p className="text-sm font-semibold text-primary mt-1">{cat.listingCount || 0} listings →</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
