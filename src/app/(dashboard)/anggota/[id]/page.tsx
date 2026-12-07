import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { anggotaDewasa, pangkalanGudep } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { formatTanggal, hitungUmur, STATUS_VERIFIKASI_LABEL } from "@/lib/utils";
import Link from "next/link";

export default async function DetailAnggotaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) return null;

  const { id } = await params;

  const result = await db
    .select({
      id: anggotaDewasa.id,
      gudepId: anggotaDewasa.gudepId,
      namaPangkalan: pangkalanGudep.namaPangkalan,
      nomorGudep: pangkalanGudep.nomorGudep,
      nta: anggotaDewasa.nta,
      nik: anggotaDewasa.nik,
      namaLengkap: anggotaDewasa.namaLengkap,
      jenisKelamin: anggotaDewasa.jenisKelamin,
      tempatLahir: anggotaDewasa.tempatLahir,
      tanggalLahir: anggotaDewasa.tanggalLahir,
      noHp: anggotaDewasa.noHp,
      alamat: anggotaDewasa.alamat,
      jabatanKepramukaan: anggotaDewasa.jabatanKepramukaan,
      golonganBinaan: anggotaDewasa.golonganBinaan,
      jenjangKursus: anggotaDewasa.jenjangKursus,
      tahunKursus: anggotaDewasa.tahunKursus,
      statusAktif: anggotaDewasa.statusAktif,
      statusVerifikasi: anggotaDewasa.statusVerifikasi,
      catatan: anggotaDewasa.catatan,
      createdAt: anggotaDewasa.createdAt,
      updatedAt: anggotaDewasa.updatedAt,
    })
    .from(anggotaDewasa)
    .innerJoin(pangkalanGudep, eq(anggotaDewasa.gudepId, pangkalanGudep.id))
    .where(eq(anggotaDewasa.id, parseInt(id)))
    .limit(1);

  if (!result.length) notFound();

  const a = result[0];
  const verif = STATUS_VERIFIKASI_LABEL[a.statusVerifikasi] ?? { label: a.statusVerifikasi, color: "bg-gray-100 text-gray-600" };

  const fields = [
    { label: "NTA", value: a.nta },
    { label: "Jenis Kelamin", value: a.jenisKelamin === "L" ? "Laki-laki" : "Perempuan" },
    { label: "Tempat Lahir", value: a.tempatLahir },
    { label: "Tanggal Lahir", value: a.tanggalLahir ? `${formatTanggal(a.tanggalLahir)} (${hitungUmur(a.tanggalLahir)})` : null },
    { label: "No HP / WhatsApp", value: a.noHp },
    { label: "Alamat", value: a.alamat },
    { label: "Gugus Depan", value: a.nomorGudep ? `${a.nomorGudep} – ${a.namaPangkalan}` : a.namaPangkalan },
    { label: "Jabatan Kepramukaan", value: a.jabatanKepramukaan },
    { label: "Golongan Binaan", value: a.golonganBinaan },
    { label: "Jenjang Kursus", value: a.jenjangKursus },
    { label: "Tahun Kursus", value: a.tahunKursus?.toString() },
    { label: "Catatan", value: a.catatan },
  ];

  return (
    <DashboardLayout
      role={session.role}
      namaTampilan={session.namaTampilan}
      pageTitle="Detail Anggota"
    >
      <div className="max-w-2xl space-y-5">
        {/* Header Card */}
        <div className="card">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center text-2xl font-bold text-green-700 flex-shrink-0">
                {a.namaLengkap.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">{a.namaLengkap}</h2>
                <p className="text-gray-500 text-sm">{a.jabatanKepramukaan} – {a.namaPangkalan}</p>
                <div className="flex gap-2 mt-2 flex-wrap">
                  <span className={`badge ${a.statusAktif === "aktif" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {a.statusAktif === "aktif" ? "Aktif" : "Nonaktif"}
                  </span>
                  <span className={`badge ${verif.color}`}>{verif.label}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detail Fields */}
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4 pb-2 border-b">Informasi Lengkap</h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            {fields.map((f) => (
              <div key={f.label}>
                <dt className="text-xs text-gray-500">{f.label}</dt>
                <dd className="text-sm font-medium text-gray-800 mt-0.5">{f.value ?? "-"}</dd>
              </div>
            ))}
          </dl>
          {(session.role === "admin_kwarran") && a.nik && (
            <div className="mt-4 pt-4 border-t">
              <dt className="text-xs text-gray-500">NIK (Sensitif)</dt>
              <dd className="text-sm font-medium text-gray-800 mt-0.5">{a.nik}</dd>
            </div>
          )}
        </div>

        {/* Meta */}
        <div className="card bg-gray-50">
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-xs text-gray-400">Dibuat</dt>
              <dd className="text-xs text-gray-600">{a.createdAt ? new Date(a.createdAt).toLocaleString("id-ID") : "-"}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-400">Diperbarui</dt>
              <dd className="text-xs text-gray-600">{a.updatedAt ? new Date(a.updatedAt).toLocaleString("id-ID") : "-"}</dd>
            </div>
          </dl>
        </div>

        {/* Actions */}
        <div className="flex gap-3 flex-wrap">
          <Link href="/anggota" className="btn-secondary">
            ← Kembali
          </Link>
          {session.role !== "viewer" && (
            <Link href={`/anggota/${a.id}/edit`} className="btn-primary">
              ✏️ Edit Data
            </Link>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
