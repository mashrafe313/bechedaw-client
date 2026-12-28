"use client";
import { useCallback, useEffect, useState } from "react";
import { Pencil, PlusCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/DashboardShell";
import { ConfirmModal, EmptyState } from "@/components/Shared";
import { api } from "@/lib/api";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState(null);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api.get("/api/categories?all=true").then((r) => setCategories(r.data || [])).catch(() => setCategories([]));
  }, []);
  useEffect(load, [load]);

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = {
      name: form.get("name").trim(),
      description: form.get("description").trim(),
      image: form.get("image").trim(),
      isActive: form.get("isActive") === "on",
    };
    setBusy(true);
    try {
      const res = editing
        ? await api.put(`/api/categories/${editing._id}`, data)
        : await api.post("/api/categories", data);
      toast.success(res.message);
      setEditing(null);
      e.target.reset();
      load();
    } catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    try {
      const res = await api.delete(`/api/categories/${toDelete._id}`);
      toast.success(res.message);
      setToDelete(null);
      load();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <DashboardShell role="admin" title="Manage Categories">
      <div className="grid gap-6 xl:grid-cols-[380px_1fr] items-start">
        <form key={editing?._id || "new"} onSubmit={submit} className="card bg-base-100 border border-base-300 shadow-sm p-6 grid gap-4">
          <h2 className="font-extrabold text-lg">{editing ? "Edit category" : "Add category"}</h2>
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Name *</span>
            <input name="name" required defaultValue={editing?.name || ""} className="input input-bordered w-full" placeholder="e.g. Electronics" />
          </label>
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Description</span>
            <textarea name="description" rows={2} defaultValue={editing?.description || ""} className="textarea textarea-bordered w-full" />
          </label>
          <label className="form-control">
            <span className="label-text font-semibold mb-2">Image URL</span>
            <input name="image" type="url" defaultValue={editing?.image || ""} className="input input-bordered w-full" placeholder="https://…" />
          </label>
          <label className="label cursor-pointer justify-start gap-3">
            <input name="isActive" type="checkbox" defaultChecked={editing ? editing.isActive !== false : true} className="toggle toggle-primary" />
            <span className="label-text font-semibold">Active</span>
          </label>
          <div className="flex gap-2">
            <button className="btn btn-primary gap-2" disabled={busy}>
              {busy ? <span className="loading loading-spinner loading-sm" /> : <PlusCircle size={16} />}
              {editing ? "Save Category" : "Add Category"}
            </button>
            {editing && <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>}
          </div>
        </form>

        {categories === null ? <div className="skeleton h-64 w-full" /> : categories.length === 0 ? (
          <EmptyState title="No categories" message="Add your first category using the form." />
        ) : (
          <div className="card bg-base-100 border border-base-300 shadow-sm overflow-x-auto">
            <table className="table min-w-[640px]">
              <thead><tr><th>Category</th><th>Listings</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={c.image} alt="" className="w-14 h-14 rounded-xl object-cover" />
                        <div><p className="font-semibold">{c.name}</p><p className="text-xs opacity-60 line-clamp-1 max-w-64">{c.description}</p></div>
                      </div>
                    </td>
                    <td className="font-bold">{c.listingCount || 0}</td>
                    <td>{c.isActive === false ? <span className="badge badge-ghost">Inactive</span> : <span className="badge badge-success">Active</span>}</td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <button className="btn btn-outline btn-xs gap-1" onClick={() => setEditing(c)}><Pencil size={13} /> Edit</button>
                        <button className="btn btn-outline btn-error btn-xs gap-1" onClick={() => setToDelete(c)}><Trash2 size={13} /> Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <ConfirmModal
        open={Boolean(toDelete)}
        title="Delete this category?"
        message={`"${toDelete?.name}" will be deleted. Categories with listings attached cannot be deleted.`}
        confirmLabel="Delete Category"
        onConfirm={remove}
        onClose={() => setToDelete(null)}
      />
    </DashboardShell>
  );
}
