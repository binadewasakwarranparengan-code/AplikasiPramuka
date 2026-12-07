"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { JABATAN_OPTIONS, GOLONGAN_OPTIONS, STATUS_VERIFIKASI_LABEL, formatTanggal } from "@/lib/utils";
import type { AnggotaWithGudep } from "@/types";
import type { PangkalanGudep } from "@/lib/db/schema";

interface Props {
  role: string;
  gudepId: number | null;
  gudeps: PangkalanGudep[];
}

export default function AnggotaClient({ role, gudepId, gudeps }: Props) {
  const [anggota, setAnggota] = useState<AnggotaWithGudep[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterGudep, setFilterGudep] = useState(gudepId?.toString() ?? "");
  const [filterJabatan, setFilterJabatan] = useState("");
  const [filterGolongan, setFilterGolongan] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterGudep) params.set("gudepId", filterGudep);
    if (filterJabatan) params.set("jabatan", filterJabatan);
    if (filterGolongan) params.set("golongan", filterGolongan);
    if (filterStatus) params.set("statusAktif", filterStatus);

    const res = await fetch(`/api/anggota?${params}`);
    if (res.ok) {
      const data = await res.json();
      setAnggota(data);
    }
    setLoading(false);
  }, [search, filterGudep, filterJabatan, filterGolongan, filterStatus]);

  useEffect(() => {
    const timer = setTimeout(fetchData, 300);
    return () => clearTimeout(timer);
  }, [fetchData]);

  async function handleDelete(id: number, nama: string) {
    if (!confirm(`Hapus data "${nama}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    setDeletingId(id);
    const res = await fetch(`/api/anggota/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAnggota((prev) => prev.filter((a) => a.id !== id));
    } else {
      alert("Gagal menghapus data.");
    }
    setDeletingId(null);
  }

  const exportUrl = () => {
    const params = new URLSearchParams();
    if (filterGudep) params.set("gudepId", filterGudep);
    if (filterJabatan) params.set("jabatan", filterJabatan);
    if (filterStatus) params.set("statusAktif", filterStatus);
    return `/api/export?${params}`;
  };

  return (
    <div className="space-y-4">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div>
          <p className="text-sm text-gray-500">
            Menampilkan <span className="font-semibold text-gray-700">{anggota.length}</span> anggota
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <a href={exportUrl()} className="btn-secondary text-sm">
            📥 Ekspor Excel
          </a>
          {role !== "viewer" && (
            <Link href="/anggota/tambah" className="btn-primary text-sm">
              + Tambah Anggota
            </Link>
          )}
        </div>
      </div>

      {/* Filter */}
      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            placeholder="🔍 Cari nama / pangkalan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field lg:col-span-2"
          />

          {role === "admin_kwarran" && (
            <select value={filterGudep} onChange={(e) => setFilterGudep(e.target.value)} className="input-field">
              <option value="">Semua Gudep</option>
              {gudeps.map((g) => (
                <option key={g.id} value={g.id}>{g.namaPangkalan}</option>
              ))}
            </select>
          )}

          <select value={filterJabatan} onChange={(e) => setFilterJabatan(e.target.value)} className="input-field">
            <option value="">Semua Jabatan</option>
            {JABATAN_OPTIONS.map((j) => <option key={j} value={j}>{j}</option>)}
          </select>

          <select value={filterGolongan} onChange={(e) => setFilterGolongan(e.target.value)} className="input-field">
            <option value="">Semua Golongan</option>
            {GOLONGAN_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>

          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field">
            <option value="">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr>
                <th className="table-th">No</th>
                <th className="table-th">Nama Lengkap</th>
                <th className="table-th">L/P</th>
                <th className="table-th">Gugus Depan</th>
                <th className="table-th">Jabatan</th>
                <th className="table-th">Golongan</th>
                <th className="table-th">Kursus</th>
                <th className="table-th">Status</th>
                <th className="table-th">Verifikasi</th>
                <th className="table-th">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-gray-400">
                    Memuat data...
                  </td>
                </tr>
              ) : anggota.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-gray-400">
                    Tidak ada data ditemukan
                  </td>
                </tr>
              ) : (
                anggota.map((a, i) => {
                  const verif = STATUS_VERIFIKASI_LABEL[a.statusVerifikasi] ?? { label: a.statusVerifikasi, color: "bg-gray-100 text-gray-600" };
                  return (
                    <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                      <td className="table-td text-gray-400 text-center">{i + 1}</td>
                      <td className="table-td font-medium">{a.namaLengkap}</td>
                      <td className="table-td text-center">
                        <span className={`badge ${a.jenisKelamin === "L" ? "bg-blue-100 text-blue-700" : "bg-pink-100 text-pink-700"}`}>
                          {a.jenisKelamin}
                        </span>
                      </td>
                      <td className="table-td text-xs">
                        {a.nomorGudep && <span className="text-gray-400">{a.nomorGudep} - </span>}
                        {a.namaPangkalan}
                      </td>
                      <td className="table-td text-xs">{a.jabatanKepramukaan}</td>
                      <td className="table-td text-xs">{a.golonganBinaan ?? "-"}</td>
                      <td className="table-td text-xs">{a.jenjangKursus ?? "-"}</td>
                      <td className="table-td">
                        <span className={`badge ${a.statusAktif === "aktif" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                          {a.statusAktif === "aktif" ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td className="table-td">
                        <span className={`badge ${verif.color}`}>{verif.label}</span>
                      </td>
                      <td className="table-td">
                        <div className="flex gap-1">
                          <Link
                            href={`/anggota/${a.id}`}
                            className="text-xs px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100"
                          >
                            Detail
                          </Link>
                          {role !== "viewer" && (
                            <Link
                              href={`/anggota/${a.id}/edit`}
                              className="text-xs px-2 py-1 rounded bg-yellow-50 text-yellow-700 hover:bg-yellow-100"
                            >
                              Edit
                            </Link>
                          )}
                          {role === "admin_kwarran" && (
                            <button
                              onClick={() => handleDelete(a.id, a.namaLengkap)}
                              disabled={deletingId === a.id}
                              className="text-xs px-2 py-1 rounded bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-50"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
