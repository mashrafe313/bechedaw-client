import { ListingGridSkeleton } from "@/components/Shared";

export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="skeleton h-10 w-72 mb-8" />
      <ListingGridSkeleton />
    </div>
  );
}
