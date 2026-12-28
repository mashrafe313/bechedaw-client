"use client";
import { useCallback, useEffect, useState } from "react";
import { Ban, Check, X } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { EmptyState, StatusBadge } from "@/components/Shared";
import { api, formatDate } from "@/lib/api";

export default function AdminSellersPage() {
  const [filter, setFilter] = useState("");
  const [sellers, setSellers] = useState(null);
  const [applications, setApplications] = useState([]);
  const [pendingRegistrations, setPendingRegistrations] = useState([]);

  const load = useCallback(() => {
    api.get(`/api/admin/sellers${filter ? `?sellerStatus=${filter}` : ""}`)
      .then((r) => setSellers(r.data || [])).catch(() => setSellers([]));
    api.get("/api/admin/seller-applications")
      .then((r) => { setApplications(r.data || []); setPendingRegistrations(r.pendingRegistrations || []); })
      .catch(() => {});
  }, [filter]);
  useEffect(load, [load]);

  const reviewApplication = async (app, status) => {
    try {
      const res = await api.patch(`/api/admin/seller-applications/${app._id}`, { status });
      toast.success(res.message);
      load();
    } catch (err) { toast.error(err.message); }
  };
  const setSellerStatus = async (seller, sellerStatus) => {
    try {
      const res = await api.patch(`/api/admin/sellers/${encodeURIComponent(seller.email)}/status`, { sellerStatus });
      toast.success(res.message);
      load();
    } catch (err) { toast.error(err.message); }
  };
  const ban = async (seller) => {
    try {
      const res = await api.patch(`/api/admin/users/${encodeURIComponent(seller.email)}/ban`, { isBanned: !seller.isBanned });
      toast.success(res.message);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const pendingApps = applications.filter((a) => a.status === "pending");

  return (
    <DashboardShell role="admin" title="Manage Sellers">
      {(pendingApps.length > 0 || pendingRegistrations.length > 0) && (
        <section className="mb-10">
          <h2 className="text-xl font-extrabold mb-4">Pending approvals</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {pendingApps.map((app) => (
              <div key={app._id} className="card bg-base-100 border border-warning/50 shadow-sm p-5">
                <p className="font-extrabold">{app.businessName}</p>
                <p className="text-sm opacity-65">{app.userName} · {app.userEmail} · {formatDate(app.createdAt)}</p>
                <p className="opacity-85 text-sm mt-2">{app.businessDescription}</p>
                {app.nidOrDocument && (
                  <a href={app.nidOrDocument} target="_blank" rel="noreferrer" className="link link-primary text-sm mt-2">View NID / document</a>
                )}
                <div className="flex gap-2 mt-4">
                  <button className="btn btn-success btn-sm gap-1" onClick={() => reviewApplication(app, "approved")}><Check size={15} /> Approve</button>
                  <button className="btn btn-outline btn-error btn-sm gap-1" onClick={() => reviewApplication(app, "rejected")}><X size={15} /> Reject</button>
                </div>
              </div>
            ))}
            {pendingRegistrations.map((seller) => (
              <div key={seller.id} className="card bg-base-100 border border-warning/50 shadow-sm p-5">
                <p className="font-extrabold">{seller.businessName || seller.name}</p>
                <p className="text-sm opacity-65">{seller.name} · {seller.email} · direct seller registration</p>
                <div className="flex gap-2 mt-4">
                  <button className="btn btn-success btn-sm gap-1" onClick={() => setSellerStatus(seller, "approved")}><Check size={15} /> Approve</button>
                  <button className="btn btn-outline btn-error btn-sm gap-1" onClick={() => setSellerStatus(seller, "rejected")}><X size={15} /> Reject</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="flex gap-2 mb-5 flex-wrap">
        {["", "pending", "approved", "rejected"].map((value) => (
          <button key={value || "all"} onClick={() => setFilter(value)} className={`btn btn-sm capitalize ${filter === value ? "btn-primary" : "btn-outline"}`}>
            {value || "All sellers"}
          </button>
        ))}
      </div>

      {sellers === null ? <div className="skeleton h-64 w-full" /> : sellers.length === 0 ? (
        <EmptyState title="No sellers found" message="No seller accounts match this filter yet." />
      ) : (
        <div className="card bg-base-100 border border-base-300 shadow-sm overflow-x-auto">
          <table className="table min-w-[820px]">
            <thead><tr><th>Seller</th><th>Business</th><th>Status</th><th>Account</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {sellers.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(s.name || "Seller")}&background=059669&color=fff&size=100`} alt="" className="w-11 h-11 rounded-full" />
                      <div><p className="font-semibold">{s.name}</p><p className="text-xs opacity-60">{s.email}</p></div>
                    </div>
                  </td>
                  <td>{s.businessName || "—"}</td>
                  <td><StatusBadge status={s.sellerStatus || "pending"} /></td>
                  <td>{s.isBanned ? <span className="badge badge-error">Banned</span> : <span className="badge badge-success">Active</span>}</td>
                  <td>
                    <div className="flex justify-end gap-2 flex-wrap">
                      {s.sellerStatus !== "approved" && (
                        <button className="btn btn-success btn-xs" onClick={() => setSellerStatus(s, "approved")}>Approve</button>
                      )}
                      {s.sellerStatus === "approved" && (
                        <button className="btn btn-outline btn-warning btn-xs" onClick={() => setSellerStatus(s, "pending")}>Suspend</button>
                      )}
                      <button className={`btn btn-outline btn-xs gap-1 ${s.isBanned ? "btn-success" : "btn-error"}`} onClick={() => ban(s)}>
                        <Ban size={13} /> {s.isBanned ? "Unban" : "Ban"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
