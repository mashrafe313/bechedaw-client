"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Save, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];
const LOCATIONS = ["Dhaka", "Chattogram", "Sylhet", "Khulna", "Rajshahi", "Barishal", "Cumilla", "Rangpur", "Mymensingh"];

export default function ListingForm({ initial, onSubmit, submitLabel = "Submit Listing" }) {
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState(initial?.images || []);
  const [imageUrl, setImageUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.get("/api/categories").then((r) => setCategories(r.data || [])).catch(() => {});
  }, []);

  const upload = async (files) => {
    const key = process.env.NEXT_PUBLIC_IMGBB_KEY;
    if (!key) return toast.info("Upload is not configured — paste image URLs instead.");
    setUploading(true);
    try {
      for (const file of Array.from(files).slice(0, 6 - images.length)) {
        const body = new FormData();
        body.append("image", file);
        const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body });
        const data = await res.json();
        if (!data.success) throw new Error("Upload failed");
        setImages((prev) => [...prev, data.data.display_url]);
      }
      toast.success("Image uploaded");
    } catch {
      toast.error("Image upload failed — paste an image URL instead.");
    } finally {
      setUploading(false);
    }
  };

  const addUrl = () => {
    if (!imageUrl.trim()) return;
    if (images.length >= 6) return toast.error("Maximum 6 images per listing");
    setImages((prev) => [...prev, imageUrl.trim()]);
    setImageUrl("");
  };

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const price = Number(form.get("price"));
    if (!images.length) return toast.error("Add at least one product image");
    if (!Number.isFinite(price) || price <= 0) return toast.error("Price must be a positive number");
    setBusy(true);
    try {
      await onSubmit({
        title: form.get("title").trim(),
        description: form.get("description").trim(),
        category: form.get("category"),
        condition: form.get("condition"),
        price,
        location: form.get("location"),
        images,
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card bg-base-100 border border-base-300 shadow-sm p-6 md:p-8 grid gap-4">
      <label className="form-control">
        <span className="label-text font-semibold mb-2">Title *</span>
        <input name="title" required minLength={5} defaultValue={initial?.title || ""} className="input input-bordered w-full" placeholder="e.g. iPhone 12 (128GB) — Battery Health 89%" />
      </label>
      <label className="form-control">
        <span className="label-text font-semibold mb-2">Description *</span>
        <textarea name="description" required minLength={20} rows={4} defaultValue={initial?.description || ""} className="textarea textarea-bordered w-full" placeholder="Condition details, what's included, reason for selling…" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="form-control">
          <span className="label-text font-semibold mb-2">Category *</span>
          <select name="category" required defaultValue={initial?.category || ""} className="select select-bordered w-full">
            <option value="" disabled>Choose category</option>
            {categories.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
          </select>
        </label>
        <label className="form-control">
          <span className="label-text font-semibold mb-2">Condition *</span>
          <select name="condition" defaultValue={initial?.condition || "used"} className="select select-bordered w-full">
            {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>
        <label className="form-control">
          <span className="label-text font-semibold mb-2">Price (BDT) *</span>
          <input name="price" type="number" min="1" required defaultValue={initial?.price || ""} className="input input-bordered w-full" placeholder="15000" />
        </label>
        <label className="form-control">
          <span className="label-text font-semibold mb-2">Location *</span>
          <select name="location" defaultValue={initial?.location || "Dhaka"} className="select select-bordered w-full">
            {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </label>
      </div>

      <div className="form-control">
        <span className="label-text font-semibold mb-2">Product images * (up to 6)</span>
        {images.length > 0 && (
          <div className="flex flex-wrap gap-3 mb-3">
            {images.map((src, i) => (
              <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-base-300">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, x) => x !== i))}
                  className="btn btn-error btn-circle btn-xs absolute top-1 right-1"
                  aria-label="Remove image"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
            className="input input-bordered w-full" placeholder="Paste an image URL…"
          />
          <button type="button" onClick={addUrl} className="btn btn-outline shrink-0">Add URL</button>
          <label className="btn btn-outline gap-2 shrink-0">
            {uploading ? <span className="loading loading-spinner loading-xs" /> : <ImagePlus size={16} />}
            Upload
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
          </label>
        </div>
      </div>

      <button className="btn btn-primary gap-2 self-start" disabled={busy || uploading}>
        {busy ? <span className="loading loading-spinner loading-sm" /> : <Save size={16} />}
        {busy ? "Saving…" : submitLabel}
      </button>
      <p className="text-xs opacity-60">Listings go through admin moderation before appearing publicly.</p>
    </form>
  );
}
