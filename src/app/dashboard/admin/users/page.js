"use client";
import { useCallback, useEffect, useState } from "react";
import { Ban, CheckCircle2, Search, Store } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { ConfirmModal, EmptyState } from "@/components/Shared";
import { api } from "@/lib/api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [detail, setDetail] = useState(null);

  const load = useCallback(() => {
    const qs = new URLSearchParams(Object.entries({ search, role }).filter(([, v]) => v)).toString();
    api.get(`/api/admin/users${qs ? `?${qs}` : ""}`).then((r) => setUsers(r.data || [])).catch(() => setUsers([]));
  }, [search, role]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const act = async () => {
    try {
      const { user, action } = confirm;
      const res = action === "ban"
        ? await api.patch(`/api/admin/users/${encodeURIComponent(user.email)}/ban`, { isBanned: !user.isBanned })
        : await api.patch(`/api/admin/users/${encodeURIComponent(user.email)}/promote-seller`);
      toast.success(res.message);
      setConfirm(null);
      load();
    } catch (err) { toast.error(err.message); }
  };

  const view = async (user) => {
    try { setDetail(await api.get(`/api/admin/users/${encodeURIComponent(user.email)}`)); }
    catch (err) { toast.error(err.message); }
  };

  return (
    <DashboardShell role="admin" title="Manage Users">
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <label className="input input-bordered flex items-center gap-2 flex-1">
          <Search size={16} className="opacity-60" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…" className="grow" />
        </label>
        <select className="select select-bordered" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option><option value="user">User</option><option value="seller">Seller</option><option value="admin">Admin</option>
        </select>
      </div>
      {users === null ? <div className="skeleton h-64 w-full" /> : users.length === 0 ? (
        <EmptyState title="No users found" message="Try a different search or role filter." />
      ) : (
        <div className="card bg-base-100 border border-base-300 shadow-sm overflow-x-auto">
          <table className="table min-w-[860px]">
            <thead><tr><th>User</th><th>Role</th><th>Seller status</th><th>Account</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={u.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || "User")}&background=059669&color=fff&size=100`} alt="" className="w-11 h-11 rounded-full" />
                      <div><p className="font-semibold">{u.name}</p><p className="text-xs opacity-60">{u.email}</p></div>
                    </div>
                  </td>
                  <td><span className="badge badge-primary badge-outline capitalize">{u.role}</span></td>
                  <td>{u.sellerStatus ? <span className="badge badge-ghost capitalize">{u.sellerStatus}</span> : "—"}</td>
                  <td>{u.isBanned ? <span className="badge badge-error">Banned</span> : <span className="badge badge-success">Active</span>}</td>
                  <td>
                    <div className="flex justify-end gap-2 flex-wrap">
                      <button className="btn btn-ghost btn-xs" onClick={() => view(u)}>Details</button>
                      {u.role === "user" && (
                        <button className="btn btn-outline btn-xs gap-1" onClick={() => setConfirm({ user: u, action: "promote" })}>
                          <Store size={13} /> Promote to Seller
                        </button>
                      )}
                      {u.role !== "admin" && (
                        <button className={`btn btn-outline btn-xs gap-1 ${u.isBanned ? "btn-success" : "btn-error"}`} onClick={() => setConfirm({ user: u, action: "ban" })}>
                          {u.isBanned ? <CheckCircle2 size={13} /> : <Ban size={13} />} {u.isBanned ? "Unban" : "Ban"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detail && (
        <div className="modal modal-open" role="dialog">
          <div className="modal-box max-w-2xl">
            <h3 className="font-extrabold text-lg">{detail.data.name}</h3>
            <p className="opacity-65 text-sm">{detail.data.email} · {detail.data.role}{detail.data.sellerStatus ? ` · ${detail.data.sellerStatus}` : ""}</p>
            <p className="font-bold mt-5 mb-2">Orders ({detail.orders.length})</p>
            {detail.orders.length === 0 ? <p className="opacity-60 text-sm">No orders.</p> : (
              <ul className="space-y-1 text-sm">{detail.orders.slice(0, 6).map((o) => <li key={o._id}>• {o.listingTitle} — {o.status} / {o.paymentStatus}</li>)}</ul>
            )}
            <p className="font-bold mt-5 mb-2">Listings ({detail.listings.length})</p>
            {detail.listings.length === 0 ? <p className="opacity-60 text-sm">No listings.</p> : (
              <ul className="space-y-1 text-sm">{detail.listings.slice(0, 6).map((l) => <li key={l._id}>• {l.title} — {l.status}</li>)}</ul>
            )}
            <div className="modal-action"><button className="btn" onClick={() => setDetail(null)}>Close</button></div>
          </div>
          <button className="modal-backdrop" onClick={() => setDetail(null)} aria-label="Close" />
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirm)}
        title={confirm?.action === "ban" ? `${confirm.user.isBanned ? "Unban" : "Ban"} this user?` : "Promote to seller?"}
        message={confirm?.action === "ban"
          ? `${confirm.user.name} (${confirm.user.email}) will ${confirm.user.isBanned ? "regain" : "lose"} access to Bechedaw.`
          : `${confirm?.user.name} will become an approved seller immediately.`}
        confirmLabel={confirm?.action === "ban" ? (confirm.user.isBanned ? "Unban User" : "Ban User") : "Promote"}
        danger={confirm?.action === "ban" && !confirm.user.isBanned}
        onConfirm={act}
        onClose={() => setConfirm(null)}
      />
    </DashboardShell>
  );
}
