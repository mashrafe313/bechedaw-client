"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, Clock3, ImageUp, Store, XCircle } from "lucide-react";
import { toast } from "sonner";
import { api, formatDate } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { PageSpinner, StatusBadge } from "./Shared";

export default function BecomeSellerForm() {
  const { user, refreshUser } = useAuth();
  const [application, setApplication] = useState(undefined);
  const [documentUrl, setDocumentUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.get("/api/sellers/application/mine")
      .then((r) => setApplication(r.data))
      .catch(() => setApplication(null));
  }, []);

  const uploadDocument = async (file) => {
    if (!file) return;
    const key = process.env.NEXT_PUBLIC_IMGBB_KEY;
    if (!key) return toast.info("Upload is not configured — paste a document URL instead.");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body });
      const data = await res.json();
      if (!data.success) throw new Error("Upload failed");
      setDocumentUrl(data.data.display_url);
      toast.success("Document uploaded");
    } catch {
      toast.error("Document upload failed — paste a URL instead.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const res = await api.post("/api/sellers/apply", {
        businessName: form.get("businessName").trim(),
        businessDescription: form.get("businessDescription").trim(),
        nidOrDocument: documentUrl || form.get("nidOrDocument")?.trim(),
        phone: form.get("phone")?.trim(),
        address: form.get("address")?.trim(),
      });
      toast.success(res.message);
      setApplication(res.data);
      await refreshUser();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (application === undefined) return <PageSpinner label="Checking your application…" />;

  if (user?.role === "seller" && user?.sellerStatus === "approved") {
    return (
      <div className="card bg-base-100 border border-base-300 shadow-sm p-10 text-center">
        <BadgeCheck size={52} className="mx-auto text-success" />
        <h2 className="text-2xl font-extrabold mt-4">You are an approved seller</h2>
        <p className="opacity-70 mt-2">Your seller dashboard and listing tools are fully unlocked.</p>
        <Link href="/dashboard/seller" className="btn btn-primary mt-6">Open Seller Dashboard</Link>
      </div>
    );
  }

  if (application?.status === "pending" || (user?.role === "seller" && user?.sellerStatus === "pending")) {
    return (
      <div className="card bg-base-100 border border-base-300 shadow-sm p-10 text-center">
        <Clock3 size={52} className="mx-auto text-warning" />
        <h2 className="text-2xl font-extrabold mt-4">Application under review</h2>
        <p className="opacity-70 mt-2">
          {application
            ? <>Submitted {formatDate(application.createdAt)} for <strong>{application.businessName}</strong>. </>
            : null}
          An admin will approve or reject it shortly — you will get a notification either way.
        </p>
        <div className="mt-4"><StatusBadge status="pending" /></div>
      </div>
    );
  }

  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm p-6 md:p-8">
      {application?.status === "rejected" && (
        <div className="alert alert-error mb-6">
          <XCircle size={19} />
          <span>Your previous application was rejected. You can apply again with updated details.</span>
        </div>
      )}
      <div className="flex items-center gap-3 mb-6">
        <span className="bg-primary/10 text-primary rounded-2xl p-3"><Store size={24} /></span>
        <div>
          <h2 className="text-xl font-extrabold">Seller application</h2>
          <p className="text-sm opacity-65">Tell us about your shop. Admin approval unlocks listing creation.</p>
        </div>
      </div>
      <form onSubmit={submit} className="grid gap-4">
        <label className="form-control">
          <span className="label-text font-semibold mb-2">Business name *</span>
          <input name="businessName" required className="input input-bordered w-full" placeholder="e.g. Rahim Electronics" />
        </label>
        <label className="form-control">
          <span className="label-text font-semibold mb-2">Business description *</span>
          <textarea name="businessDescription" required rows={3} className="textarea textarea-bordered w-full" placeholder="What do you sell, and where are you based?" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Phone</span>
            <input name="phone" className="input input-bordered w-full" placeholder="01XXXXXXXXX" />
          </label>
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Address</span>
            <input name="address" className="input input-bordered w-full" placeholder="Area, city" />
          </label>
        </div>
        <div className="form-control">
          <span className="label-text font-semibold mb-2">NID / document</span>
          <div className="flex gap-2">
            <input
              name="nidOrDocument"
              type="url"
              value={documentUrl}
              onChange={(e) => setDocumentUrl(e.target.value)}
              className="input input-bordered w-full"
              placeholder="Document URL or upload →"
            />
            <label className="btn btn-outline gap-2 shrink-0">
              {uploading ? <span className="loading loading-spinner loading-xs" /> : <ImageUp size={16} />}
              Upload
              <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadDocument(e.target.files?.[0])} />
            </label>
          </div>
        </div>
        <button className="btn btn-primary gap-2" disabled={busy || uploading}>
          {busy ? <span className="loading loading-spinner loading-sm" /> : <Store size={17} />}
          {busy ? "Submitting…" : "Submit Seller Application"}
        </button>
      </form>
    </div>
  );
}
