export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  let body = null;
  try { body = await res.json(); } catch { /* non-JSON */ }
  if (!res.ok) throw new Error(body?.message || `Request failed (${res.status})`);
  return body;
}

export const api = {
  get: (path) => request(path),
  post: (path, data) => request(path, { method: "POST", body: JSON.stringify(data || {}) }),
  put: (path, data) => request(path, { method: "PUT", body: JSON.stringify(data || {}) }),
  patch: (path, data) => request(path, { method: "PATCH", body: JSON.stringify(data || {}) }),
  delete: (path) => request(path, { method: "DELETE" }),
};

export const taka = (n) => `৳${Number(n || 0).toLocaleString("en-IN")}`;
export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";
