"use client";

import { useState, useEffect } from "react";
import type { PangkalanGudep } from "@/lib/db/schema";

interface UserRow {
  id: number;
  email: string;
  namaTampilan: string;
  role: string;
  gudepId: number | null;
  namaPangkalan?: string;
  isActive: boolean;
  createdAt: string | null;
}

interface Props { gudeps: PangkalanGudep[]; }

const ROLE_LABEL: Record<string, string> = {
  admin_kwarran: "Admin Kwarran",
  operator_gudep: "Operator Gudep",
  viewer: "Viewer",
};

export default function UsersClient({ gudeps }: Props) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    email: "", namaTampilan: "", password: "", role: "operator_gudep", gudepId: "",
  });

  useEffect(() => { fetchUsers(); }, []);

  async function fetchUsers() {
    setLoading(true);
    const res = await fetch("/api/users");
    if (res.ok) setUsers(await res.json());
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        gudepId: form.gudepId ? parseInt(form.gudepId) : null,
      }),
    });

    if (res.ok) {
      setShowForm(false);
      fetchUsers();
    } else {
      const data = await res.json();
      setError(data.message ?? "Gagal menyimpan");
    }
    setSaving(false);
  }

  async function toggleActive(id: number, current: boolean) {
    await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !current }),
    });
    fetchUsers();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{users.length} pengguna terdaftar</p>
        <button onClick={() => { setError(""); setShowForm(true); }} className="btn-primary text-sm">
          + Tambah Pengguna
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="font-semibold text-gray-800 mb-4">Tambah Pengguna</h3>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm mb-3">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="label-field">Nama Tampilan <span className="text-red-500">*</span></label>
                <input value={form.namaTampilan} onChange={(e) => setForm((p) => ({ ...p, namaTampilan: e.target.value }))}
                  className="input-field" required />
              </div>
              <div>
                <label className="label-field">Email <span className="text-red-500">*</span></label>
                <input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="input-field" required />
              </div>
              <div>
                <label className="label-field">Password <span className="text-red-500">*</span></label>
                <input type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  className="input-field" required minLength={6} />
              </div>
              <div>
                <label className="label-field">Role <span className="text-red-500">*</span></label>
                <select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} className="input-field">
                  <option value="admin_kwarran">Admin Kwarran</option>
                  <option value="operator_gudep">Operator Gudep</option>
                  <option value="viewer">Viewer</option>
                </select>
              </div>
              {form.role === "operator_gudep" && (
                <div>
                  <label className="label-field">Gugus Depan</label>
                  <select value={form.gudepId} onChange={(e) => setForm((p) => ({ ...p, gudepId: e.target.value }))} className="input-field">
                    <option value="">-- Pilih Gudep --</option>
                    {gudeps.map((g) => <option key={g.id} value={g.id}>{g.namaPangkalan}</option>)}
                  </select>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Batal</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? "Menyimpan..." : "Simpan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-th">Nama</th>
              <th className="table-th">Email</th>
              <th className="table-th">Role</th>
              <th className="table-th">Gugus Depan</th>
              <th className="table-th">Status</th>
              <th className="table-th">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-10 text-gray-400">Memuat...</td></tr>
            ) : users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="table-td font-medium">{u.namaTampilan}</td>
                <td className="table-td text-gray-600 text-sm">{u.email}</td>
                <td className="table-td">
                  <span className={`badge ${u.role === "admin_kwarran" ? "bg-purple-100 text-purple-700" : u.role === "operator_gudep" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"}`}>
                    {ROLE_LABEL[u.role] ?? u.role}
                  </span>
                </td>
                <td className="table-td text-sm text-gray-500">{u.namaPangkalan ?? "-"}</td>
                <td className="table-td">
                  <span className={`badge ${u.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                    {u.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </td>
                <td className="table-td">
                  <button
                    onClick={() => toggleActive(u.id, u.isActive)}
                    className={`text-xs px-2 py-1 rounded ${u.isActive ? "bg-red-50 text-red-700 hover:bg-red-100" : "bg-green-50 text-green-700 hover:bg-green-100"}`}
                  >
                    {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
