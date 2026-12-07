"use client";

import { useState, useEffect } from "react";
import { JENJANG_SATUAN_OPTIONS } from "@/lib/utils";
import type { PangkalanGudep } from "@/lib/db/schema";

interface Props { role: string; }

export default function GudepClient({ role }: Props) {
  const [gudeps, setGudeps] = useState<PangkalanGudep[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PangkalanGudep | null>(null);
  const [form, setForm] = useState({ nomorGudep: "", namaPangkalan: "", jenjangSatuan: "SD/MI", desaKelurahan: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { fetchData(); }, []);

  async function fetchData() {
    setLoading(true);
    const res = await fetch("/api/gudep");
    if (res.ok) setGudeps(await res.json());
    setLoading(false);
  }

  function openAdd() {
    setEditing(null);
    setForm({ nomorGudep: "", namaPangkalan: "", jenjangSatuan: "SD/MI", desaKelurahan: "" });
    setError("");
    setShowForm(true);
  }

  function openEdit(g: PangkalanGudep) {
    setEditing(g);
    setForm({
      nomorGudep: g.nomorGudep ?? "",
      namaPangkalan: g.namaPangkalan,
      jenjangSatuan: g.jenjangSatuan,
      desaKelurahan: g.desaKelurahan ?? "",
    });
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const res = await fetch("/api/gudep", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing ? { id: editing.id, ...form } : form),
    });

    if (res.ok) {
      setShowForm(false);
      fetchData();
    } else {
      const data = await res.json();
      setError(data.message ?? "Gagal menyimpan");
    }
    setSaving(false);
  }

  async function handleDelete(id: number, nama: string) {
    if (!confirm(`Hapus "${nama}"? Pastikan tidak ada anggota yang terdaftar.`)) return;
    await fetch(`/api/gudep?id=${id}`, { method: "DELETE" });
    fetchData();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{gudeps.length} gugus depan terdaftar</p>
        {role === "admin_kwarran" && (
          <button onClick={openAdd} className="btn-primary text-sm">+ Tambah Gudep</button>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="font-semibold text-gray-800 mb-4">{editing ? "Edit Gugus Depan" : "Tambah Gugus Depan"}</h3>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm mb-3">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="label-field">Nomor Gudep</label>
                <input value={form.nomorGudep} onChange={(e) => setForm((p) => ({ ...p, nomorGudep: e.target.value }))}
                  className="input-field" placeholder="Contoh: 02.001 (opsional)" />
              </div>
              <div>
                <label className="label-field">Nama Pangkalan <span className="text-red-500">*</span></label>
                <input value={form.namaPangkalan} onChange={(e) => setForm((p) => ({ ...p, namaPangkalan: e.target.value }))}
                  className="input-field" required placeholder="Nama sekolah/instansi" />
              </div>
              <div>
                <label className="label-field">Jenjang Satuan <span className="text-red-500">*</span></label>
                <select value={form.jenjangSatuan} onChange={(e) => setForm((p) => ({ ...p, jenjangSatuan: e.target.value }))}
                  className="input-field" required>
                  {JENJANG_SATUAN_OPTIONS.map((j) => <option key={j} value={j}>{j}</option>)}
                </select>
              </div>
              <div>
                <label className="label-field">Desa/Kelurahan</label>
                <input value={form.desaKelurahan} onChange={(e) => setForm((p) => ({ ...p, desaKelurahan: e.target.value }))}
                  className="input-field" placeholder="Lokasi pangkalan" />
              </div>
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
              <th className="table-th">No</th>
              <th className="table-th">Nomor Gudep</th>
              <th className="table-th">Nama Pangkalan</th>
              <th className="table-th">Jenjang</th>
              <th className="table-th">Desa/Kelurahan</th>
              {role === "admin_kwarran" && <th className="table-th">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="text-center py-10 text-gray-400">Memuat...</td></tr>
            ) : gudeps.map((g, i) => (
              <tr key={g.id} className="hover:bg-gray-50">
                <td className="table-td text-center text-gray-400">{i + 1}</td>
                <td className="table-td font-mono text-sm">{g.nomorGudep ?? "-"}</td>
                <td className="table-td font-medium">{g.namaPangkalan}</td>
                <td className="table-td"><span className="badge bg-blue-100 text-blue-700">{g.jenjangSatuan}</span></td>
                <td className="table-td text-gray-500">{g.desaKelurahan ?? "-"}</td>
                {role === "admin_kwarran" && (
                  <td className="table-td">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(g)} className="text-xs px-2 py-1 rounded bg-yellow-50 text-yellow-700 hover:bg-yellow-100">Edit</button>
                      <button onClick={() => handleDelete(g.id, g.namaPangkalan)} className="text-xs px-2 py-1 rounded bg-red-50 text-red-700 hover:bg-red-100">Hapus</button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
