"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, ImageUp, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function ProfileForm({ seller = false }) {
  const { user, updateProfile } = useAuth();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ name: "", image: "", phone: "", address: "", businessName: "", businessDescription: "" });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        image: user.image || "",
        phone: user.phone || "",
        address: user.address || "",
        businessName: user.businessName || "",
        businessDescription: user.businessDescription || "",
      });
    }
  }, [user]);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const upload = async (file) => {
    if (!file) return;
    const key = process.env.NEXT_PUBLIC_IMGBB_KEY;
    if (!key) return toast.info("Upload is not configured — paste an image URL instead.");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body });
      const data = await res.json();
      if (!data.success) throw new Error("Upload failed");
      setForm((prev) => ({ ...prev, image: data.data.display_url }));
      toast.success("Photo uploaded — save to apply it");
    } catch {
      toast.error("Photo upload failed — paste an image URL instead.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateProfile(form);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card bg-base-100 border border-base-300 shadow-sm p-6 md:p-8">
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative">
          <div className="avatar">
            <div className="w-28 rounded-full ring ring-primary ring-offset-4 ring-offset-base-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={form.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "User")}&background=059669&color=fff&size=150`} alt={form.name} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn btn-primary btn-circle btn-sm absolute bottom-1 right-1 shadow"
            aria-label="Upload profile photo"
          >
            {uploading ? <span className="loading loading-spinner loading-xs" /> : <Camera size={15} />}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
        </div>
        <div className="flex-1 w-full">
          <p className="font-extrabold text-xl">{user?.name}</p>
          <p className="opacity-65">{user?.email} · <span className="capitalize">{user?.role}</span>{user?.sellerStatus ? ` (${user.sellerStatus})` : ""}</p>
          <label className="form-control mt-4">
            <span className="label-text font-semibold mb-2 flex items-center gap-2"><ImageUp size={15} /> Profile image URL</span>
            <input type="url" value={form.image} onChange={set("image")} className="input input-bordered w-full" placeholder="https://…" />
          </label>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 mt-7">
        <label className="form-control">
          <span className="label-text font-semibold mb-2">Full name</span>
          <input required value={form.name} onChange={set("name")} className="input input-bordered w-full" />
        </label>
        <label className="form-control">
          <span className="label-text font-semibold mb-2">Phone</span>
          <input value={form.phone} onChange={set("phone")} className="input input-bordered w-full" placeholder="01XXXXXXXXX" />
        </label>
        <label className="form-control sm:col-span-2">
          <span className="label-text font-semibold mb-2">Address</span>
          <input value={form.address} onChange={set("address")} className="input input-bordered w-full" placeholder="House, road, area, city" />
        </label>
        {seller && (
          <>
            <label className="form-control sm:col-span-2">
              <span className="label-text font-semibold mb-2">Business name</span>
              <input value={form.businessName} onChange={set("businessName")} className="input input-bordered w-full" />
            </label>
            <label className="form-control sm:col-span-2">
              <span className="label-text font-semibold mb-2">Business description</span>
              <textarea rows={3} value={form.businessDescription} onChange={set("businessDescription")} className="textarea textarea-bordered w-full" />
            </label>
          </>
        )}
      </div>
      <button className="btn btn-primary gap-2 mt-7 self-start" disabled={busy || uploading}>
        {busy ? <span className="loading loading-spinner loading-sm" /> : <Save size={16} />}
        {busy ? "Saving…" : "Save Profile"}
      </button>
    </form>
  );
}
