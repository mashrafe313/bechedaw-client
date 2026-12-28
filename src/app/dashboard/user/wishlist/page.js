"use client";
import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { EmptyState, ListingCard, ListingGridSkeleton } from "@/components/Shared";
import { api } from "@/lib/api";

export default function WishlistPage() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    api.get("/api/listings/wishlist/mine").then((r) => setItems(r.data || [])).catch(() => setItems([]));
  }, []);
  return (
    <DashboardShell role="user" title="My Wishlist">
      {items === null ? <ListingGridSkeleton /> : items.length === 0 ? (
        <EmptyState title="Your wishlist is empty" message="Tap the heart on any listing to save it here for later." href="/listings" cta="Browse Listings" />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((listing) => <ListingCard key={listing._id} listing={listing} />)}
        </div>
      )}
    </DashboardShell>
  );
}
