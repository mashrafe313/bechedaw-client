"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageUp, ShoppingBag, Store, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { register, loginWithGoogle } = useAuth();
  const [role, setRole] = useState("user");
  const [photo, setPhoto] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const strength = [password.length >= 6, /[A-Z]/.test(password), /[a-z]/.test(password), /\d/.test(password)].filter(Boolean).length;

  const uploadPhoto = async (file) => {
    if (!file) return;
    const key = process.env.NEXT_PUBLIC_IMGBB_KEY;
    if (!key) {
      toast.info("Photo upload is not configured — paste a photo URL instead.");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body });
      const data = await res.json();
      if (!data.success) throw new Error("Upload failed");
      setPhoto(data.data.display_url);
      toast.success("Profile photo uploaded");
    } catch {
      toast.error("Photo upload failed — paste a photo URL instead.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = form.get("password");
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      return toast.error("Password must be at least 6 characters with one uppercase and one lowercase letter");
    }
    setBusy(true);
    try {
      await register({
        name: form.get("name").trim(),
        email: form.get("email").trim(),
        photo: photo || form.get("photo")?.trim() || `https://ui-avatars.com/api/?name=${encodeURIComponent(form.get("name").trim())}&background=059669&color=fff&size=150`,
        password,
        role,
        businessName: form.get("businessName")?.trim(),
      });
      toast.success(
        role === "seller"
          ? "Seller account created! An admin will review and approve it before you can list products."
          : "Account created! Please log in."
      );
      router.push("/login");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-16">
      <div className="card bg-base-100 border border-base-300 shadow-xl p-8">
        <h1 className="text-3xl font-extrabold">Join Bechedaw.com</h1>
        <p className="opacity-70 mt-2">Buy pre-owned treasures or sell what you no longer need.</p>

        <div className="grid grid-cols-2 gap-3 mt-7">
          <button
            type="button"
            onClick={() => setRole("user")}
            className={`card border-2 p-4 text-left transition ${role === "user" ? "border-primary bg-primary/5" : "border-base-300"}`}
          >
            <ShoppingBag className="text-primary" size={24} />
            <p className="font-bold mt-2">I want to Buy</p>
            <p className="text-xs opacity-65 mt-1">Browse, purchase and review instantly.</p>
          </button>
          <button
            type="button"
            onClick={() => setRole("seller")}
            className={`card border-2 p-4 text-left transition ${role === "seller" ? "border-primary bg-primary/5" : "border-base-300"}`}
          >
            <Store className="text-primary" size={24} />
            <p className="font-bold mt-2">I want to Sell</p>
            <p className="text-xs opacity-65 mt-1">Admin approval required before listing.</p>
          </button>
        </div>

        <form onSubmit={submit} className="grid gap-4 mt-6">
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Full name</span>
            <input name="name" required className="input input-bordered w-full" placeholder="Your name" />
          </label>
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Email</span>
            <input name="email" type="email" required className="input input-bordered w-full" placeholder="you@example.com" />
          </label>
          {role === "seller" && (
            <label className="form-control">
              <span className="label-text font-semibold mb-2">Business / shop name</span>
              <input name="businessName" className="input input-bordered w-full" placeholder="e.g. Rahim Electronics" />
            </label>
          )}
          <div className="form-control">
            <span className="label-text font-semibold mb-2">Profile photo</span>
            <div className="flex gap-2">
              <input
                name="photo"
                type="url"
                value={photo}
                onChange={(e) => setPhoto(e.target.value)}
                className="input input-bordered w-full"
                placeholder="Photo URL or upload →"
              />
              <label className="btn btn-outline gap-2 shrink-0">
                {uploading ? <span className="loading loading-spinner loading-xs" /> : <ImageUp size={16} />}
                Upload
                <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadPhoto(e.target.files?.[0])} />
              </label>
            </div>
          </div>
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Password</span>
            <input name="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input input-bordered w-full" placeholder="Min. 6 chars, upper + lowercase" />
            <span className="flex gap-1 mt-2">
              {[1,2,3,4].map((i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= strength ? (strength <= 2 ? "bg-warning" : "bg-success") : "bg-base-300"}`} />
              ))}
            </span>
            <span className="text-xs opacity-60 mt-1">{password ? ["Too weak","Weak","Okay","Good","Strong"][strength] : "Use at least 6 characters with upper and lowercase letters."}</span>
          </label>
          <button className="btn btn-primary gap-2" disabled={busy || uploading}>
            {busy ? <span className="loading loading-spinner loading-sm" /> : <UserPlus size={17} />}
            {busy ? "Creating account…" : role === "seller" ? "Register as Seller" : "Register"}
          </button>
        </form>
        <div className="divider">OR</div>
        <button
          type="button"
          onClick={async () => {
            try {
              const user = await loginWithGoogle();
              if (user) {
                toast.success("Signed in with Google");
                router.push("/");
              }
            } catch (err) {
              toast.error(err.message);
            }
          }}
          className="btn btn-outline w-full gap-3"
        >
          <span className="font-extrabold text-lg" style={{ color: "#4285F4" }}>G</span> Register with Google
        </button>
        <p className="text-center text-sm opacity-75 mt-6">
          Already have an account? <Link href="/login" className="link link-primary font-semibold">Login</Link>
        </p>
      </div>
    </div>
  );
}
