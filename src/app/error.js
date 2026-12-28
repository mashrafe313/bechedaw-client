"use client";

import Link from "next/link";

export default function ErrorPage({ error, reset }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-28 text-center">
      <p className="text-6xl">⚠️</p>
      <h1 className="text-3xl font-bold mt-4">Something went wrong</h1>
      <p className="opacity-70 mt-3">{error?.message || "An unexpected error occurred. Please try again."}</p>
      <div className="flex justify-center gap-3 mt-8">
        <button onClick={() => reset()} className="btn btn-primary">Try Again</button>
        <Link href="/" className="btn btn-ghost">Back to Home</Link>
      </div>
    </div>
  );
}
