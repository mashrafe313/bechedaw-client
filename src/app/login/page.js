"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { toast } from "sonner";
import { useAuth, dashboardPath } from "@/context/AuthContext";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { login, loginWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const user = await login({ email: form.get("email").trim(), password: form.get("password") });
      toast.success(`Welcome back, ${user.name?.split(" ")[0] || "friend"}!`);
      router.push(params.get("from") || dashboardPath(user));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    try {
      const user = await loginWithGoogle();
      if (user) {
        toast.success("Signed in with Google");
        router.push(dashboardPath(user));
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="card bg-base-100 border border-base-300 shadow-xl p-8">
        <h1 className="text-3xl font-extrabold">Welcome back</h1>
        <p className="opacity-70 mt-2">Log in to buy, sell and manage your Bechedaw account.</p>
        <form onSubmit={submit} className="grid gap-4 mt-7">
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Email</span>
            <input name="email" type="email" required className="input input-bordered w-full" placeholder="you@example.com" />
          </label>
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Password</span>
            <span className="join w-full">
              <input name="password" type={showPassword ? "text" : "password"} required className="input input-bordered join-item w-full" placeholder="Your password" />
              <button type="button" className="btn btn-outline join-item" onClick={() => setShowPassword((v) => !v)} aria-label="Toggle password visibility">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </span>
          </label>
          <button className="btn btn-primary gap-2" disabled={busy}>
            {busy ? <span className="loading loading-spinner loading-sm" /> : <LogIn size={17} />}
            {busy ? "Logging in…" : "Login"}
          </button>
        </form>
        <div className="divider">OR</div>
        <button onClick={google} className="btn btn-outline w-full gap-3">
          <span className="font-extrabold text-lg" style={{ color: "#4285F4" }}>G</span> Continue with Google
        </button>
        <p className="text-center text-sm opacity-75 mt-6">
          New to Bechedaw? <Link href="/register" className="link link-primary font-semibold">Create an account</Link>
        </p>
        <div className="bg-base-200 rounded-2xl p-4 mt-6 text-xs leading-relaxed">
          <p className="font-bold mb-1">Demo accounts</p>
          <p>Admin: admin@bechedaw.com / Admin@123</p>
          <p>Seller: seller@bechedaw.com / Seller@123</p>
          <p>User: user@bechedaw.com / User@123</p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-32 text-center"><span className="loading loading-spinner loading-lg text-primary" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
