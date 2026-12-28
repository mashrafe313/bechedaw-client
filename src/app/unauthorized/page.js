import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-28 text-center">
      <p className="text-7xl font-extrabold text-primary">403</p>
      <h1 className="text-3xl font-bold mt-3">Unauthorized access</h1>
      <p className="opacity-70 mt-3">You do not have permission to view this page. Please log in with the right account.</p>
      <div className="flex justify-center gap-3 mt-8">
        <Link href="/login" className="btn btn-primary">Login</Link>
        <Link href="/" className="btn btn-ghost">Back to Home</Link>
      </div>
    </div>
  );
}
