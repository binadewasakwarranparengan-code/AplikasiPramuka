"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { JABATAN_OPTIONS, GOLONGAN_OPTIONS, JENJANG_KURSUS_OPTIONS } from "@/lib/utils";
import type { PangkalanGudep, AnggotaDewasa } from "@/lib/db/schema";

interface Props {
  mode: "tambah" | "edit";
  anggota?: AnggotaDewasa;
  gudeps: PangkalanGudep[];
  role: string;
  defaultGudepId: number | null;
}

export default function AnggotaForm({ mode, anggota, gudeps, role, defaultGudepId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    gudepId: anggota?.gudepId?.toString() ?? defaultGudepId?.toString() ?? "",
    nta: anggota?.nta ?? "",
    nik: anggota?.nik ?? "",
    namaLengkap: anggota?.namaLengkap ?? "",
    jenisKelamin: anggota?.jenisKelamin ?? "L",
    tempatLahir: anggota?.tempatLahir ?? "",
    tanggalLahir: anggota?.tanggalLahir ?? "",
    noHp: anggota?.noHp ?? "",
    alamat: anggota?.alamat ?? "",
    jabatanKepramukaan: anggota?.jabatanKepramukaan ?? "Pembina",
    golonganBinaan: anggota?.golonganBinaan ?? "Penggalang",
    jenjangKursus: anggota?.jenjangKursus ?? "Non-Kursus",
    tahunKursus: anggota?.tahunKursus?.toString() ?? "",
    statusAktif: anggota?.statusAktif ?? "aktif",
    statusVerifikasi: anggota?.statusVerifikasi ?? "draft",
    catatan: anggota?.catatan ?? "",
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      ...form,
      gudepId: parseInt(form.gudepId),
      tahunKursus: form.tahunKursus ? parseInt(form.tahunKursus) : null,
    };

    try {
      const res = await fetch(
        mode === "tambah" ? "/api/anggota" : `/api/anggota/${anggota?.id}`,
        {
          method: mode === "tambah" ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const data = await res.json();
        setError(data.message ?? "Terjadi kesalahan");
        return;
      }

      router.push("/anggota");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

  return (
    <div className="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Identitas */}
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4 pb-2 border-b">Identitas & Kontak</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label-field">Nama Lengkap <span className="text-red-500">*</span></label>
              <input name="namaLengkap" value={form.namaLengkap} onChange={handleChange}
                className="input-field" required placeholder="Nama lengkap beserta gelar" />
            </div>

            <div>
              <label className="label-field">Jenis Kelamin <span className="text-red-500">*</span></label>
              <select name="jenisKelamin" value={form.jenisKelamin} onChange={handleChange} className="input-field" required>
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>

            <div>
              <label className="label-field">NTA (Nomor Tanda Anggota)</label>
              <input name="nta" value={form.nta} onChange={handleChange}
                className="input-field" placeholder="Opsional" />
            </div>

            <div>
              <label className="label-field">Tempat Lahir</label>
              <input name="tempatLahir" value={form.tempatLahir} onChange={handleChange}
                className="input-field" placeholder="Kota/Kabupaten" />
            </div>

            <div>
              <label className="label-field">Tanggal Lahir</label>
              <input name="tanggalLahir" type="date" value={form.tanggalLahir} onChange={handleChange}
                className="input-field" />
            </div>

            <div>
              <label className="label-field">No HP / WhatsApp</label>
              <input name="noHp" value={form.noHp} onChange={handleChange}
                className="input-field" placeholder="08xxxxxxxxxx" />
            </div>

            {role === "admin_kwarran" && (
              <div>
                <label className="label-field">NIK (Sensitif)</label>
                <input name="nik" value={form.nik} onChange={handleChange}
                  className="input-field" placeholder="16 digit NIK" maxLength={16} />
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="label-field">Alamat Domisili</label>
              <textarea name="alamat" value={form.alamat} onChange={handleChange}
                className="input-field resize-none" rows={2} placeholder="Desa/Kelurahan, Kecamatan, Kabupaten" />
            </div>
          </div>
        </div>

        {/* Kepramukaan */}
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4 pb-2 border-b">Data Kepramukaan</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label-field">Gugus Depan / Satuan <span className="text-red-500">*</span></label>
              <select
                name="gudepId"
                value={form.gudepId}
                onChange={handleChange}
                className="input-field"
                required
                disabled={role === "operator_gudep"}
              >
                <option value="">-- Pilih Gugus Depan --</option>
                {gudeps.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.nomorGudep ? `${g.nomorGudep} - ` : ""}{g.namaPangkalan}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-field">Jabatan Kepramukaan <span className="text-red-500">*</span></label>
              <select name="jabatanKepramukaan" value={form.jabatanKepramukaan} onChange={handleChange} className="input-field" required>
                {JABATAN_OPTIONS.map((j) => <option key={j} value={j}>{j}</option>)}
              </select>
            </div>

            <div>
              <label className="label-field">Golongan Binaan</label>
              <select name="golonganBinaan" value={form.golonganBinaan} onChange={handleChange} className="input-field">
                <option value="">-- Pilih --</option>
                {GOLONGAN_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>

            <div>
              <label className="label-field">Jenjang Kursus</label>
              <select name="jenjangKursus" value={form.jenjangKursus} onChange={handleChange} className="input-field">
                {JENJANG_KURSUS_OPTIONS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>

            <div>
              <label className="label-field">Tahun Kursus</label>
              <select name="tahunKursus" value={form.tahunKursus} onChange={handleChange} className="input-field">
                <option value="">-- Tahun --</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            <div>
              <label className="label-field">Status Keaktifan</label>
              <select name="statusAktif" value={form.statusAktif} onChange={handleChange} className="input-field">
                <option value="aktif">Aktif</option>
                <option value="nonaktif">Nonaktif</option>
              </select>
            </div>

            {role === "admin_kwarran" && (
              <div>
                <label className="label-field">Status Verifikasi</label>
                <select name="statusVerifikasi" value={form.statusVerifikasi} onChange={handleChange} className="input-field">
                  <option value="draft">Draft</option>
                  <option value="pending">Menunggu Verifikasi</option>
                  <option value="verified">Terverifikasi</option>
                  <option value="revisi">Perlu Revisi</option>
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="label-field">Catatan</label>
              <textarea name="catatan" value={form.catatan} onChange={handleChange}
                className="input-field resize-none" rows={2} placeholder="Catatan tambahan (opsional)" />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button type="button" onClick={() => router.back()} className="btn-secondary">
            Batal
          </button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Menyimpan..." : mode === "tambah" ? "Simpan Data" : "Perbarui Data"}
          </button>
        </div>
      </form>
    </div>
  );
}
