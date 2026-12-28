"use client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import ListingForm from "@/components/ListingForm";
import { api } from "@/lib/api";

export default function CreateListingPage() {
  const router = useRouter();
  return (
    <DashboardShell role="seller" title="Create Listing">
      <div className="max-w-4xl">
        <ListingForm
          submitLabel="Submit for Approval"
          onSubmit={async (data) => {
            const res = await api.post("/api/listings", data);
            toast.success(res.message);
            router.push("/dashboard/seller/listings");
          }}
        />
      </div>
    </DashboardShell>
  );
}
