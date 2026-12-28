import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-28 text-center">
      <p className="text-7xl font-extrabold text-primary">404</p>
      <h1 className="text-3xl font-bold mt-3">This page was already sold</h1>
      <p className="opacity-70 mt-3">The page you are looking for does not exist or has been moved.</p>
      <div className="flex justify-center gap-3 mt-8">
        <Link href="/" className="btn btn-primary">Back to Home</Link>
        <Link href="/listings" className="btn btn-ghost">Browse Listings</Link>
      </div>
    </div>
  );
}
