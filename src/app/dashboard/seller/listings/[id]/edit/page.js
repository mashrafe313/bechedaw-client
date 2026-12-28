"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import ListingForm from "@/components/ListingForm";
import { PageSpinner } from "@/components/Shared";
import { api } from "@/lib/api";

export default function EditListingPage() {
  const { id } = useParams();
  const router = useRouter();
  const [listing, setListing] = useState(undefined);
  useEffect(() => {
    api.get("/api/listings/mine")
      .then((r) => setListing((r.data || []).find((l) => String(l._id) === String(id)) || null))
      .catch(() => setListing(null));
  }, [id]);
  return (
    <DashboardShell role="seller" title="Edit Listing">
      <div className="max-w-4xl">
        {listing === undefined ? <PageSpinner label="Loading listing…" /> : !listing ? (
          <p className="opacity-70">Listing not found in your account.</p>
        ) : (
          <ListingForm
            initial={listing}
            submitLabel="Save & Send for Review"
            onSubmit={async (data) => {
              const res = await api.put(`/api/listings/${id}`, data);
              toast.success(res.message);
              router.push("/dashboard/seller/listings");
            }}
          />
        )}
      </div>
    </DashboardShell>
  );
}
