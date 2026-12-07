import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { anggotaDewasa, pangkalanGudep } from "@/lib/db/schema";
import { eq, sql, count } from "drizzle-orm";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) return null;

  // Hitung statistik
  const totalAnggota = await db.select({ count: count() }).from(anggotaDewasa);
  const totalAktif = await db
    .select({ count: count() })
    .from(anggotaDewasa)
    .where(eq(anggotaDewasa.statusAktif, "aktif"));
  const totalLaki = await db
    .select({ count: count() })
    .from(anggotaDewasa)
    .where(eq(anggotaDewasa.jenisKelamin, "L"));
  const totalPerempuan = await db
    .select({ count: count() })
    .from(anggotaDewasa)
    .where(eq(anggotaDewasa.jenisKelamin, "P"));
  const totalGudep = await db.select({ count: count() }).from(pangkalanGudep);
  const totalVerified = await db
    .select({ count: count() })
    .from(anggotaDewasa)
    .where(eq(anggotaDewasa.statusVerifikasi, "verified"));
  const totalPending = await db
    .select({ count: count() })
    .from(anggotaDewasa)
    .where(eq(anggotaDewasa.statusVerifikasi, "pending"));

  const perJabatan = await db
    .select({
      jabatan: anggotaDewasa.jabatanKepramukaan,
      jumlah: count(),
    })
    .from(anggotaDewasa)
    .groupBy(anggotaDewasa.jabatanKepramukaan)
    .orderBy(sql`count(*) desc`);

  const perGudep = await db
    .select({
      namaPangkalan: pangkalanGudep.namaPangkalan,
      jumlah: count(anggotaDewasa.id),
    })
    .from(pangkalanGudep)
    .leftJoin(anggotaDewasa, eq(anggotaDewasa.gudepId, pangkalanGudep.id))
    .groupBy(pangkalanGudep.id, pangkalanGudep.namaPangkalan)
    .orderBy(sql`count(anggota_dewasa.id) desc`)
    .limit(8);

  const stats = [
    { label: "Total Anggota Dewasa", value: totalAnggota[0].count, color: "bg-green-700", icon: "👥" },
    { label: "Anggota Aktif", value: totalAktif[0].count, color: "bg-green-600", icon: "✅" },
    { label: "Laki-laki", value: totalLaki[0].count, color: "bg-blue-600", icon: "👨" },
    { label: "Perempuan", value: totalPerempuan[0].count, color: "bg-pink-600", icon: "👩" },
    { label: "Gugus Depan", value: totalGudep[0].count, color: "bg-yellow-600", icon: "🏕️" },
    { label: "Terverifikasi", value: totalVerified[0].count, color: "bg-teal-600", icon: "✔️" },
  ];

  return (
    <DashboardLayout
      role={session.role}
      namaTampilan={session.namaTampilan}
      pageTitle="Dasbor"
    >
      <div className="space-y-6">
        {/* Welcome */}
        <div className="card bg-gradient-to-r from-green-700 to-green-600 text-white border-0">
          <h2 className="text-xl font-bold">Selamat datang, {session.namaTampilan}! 👋</h2>
          <p className="text-green-100 text-sm mt-1">
            Sistem Pendataan Anggota Dewasa Kwartir Ranting Parengan, Kabupaten Tuban
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="card text-center p-4">
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="text-3xl font-bold text-gray-800">{s.value}</div>
              <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Pending notification */}
        {session.role === "admin_kwarran" && totalPending[0].count > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🔔</span>
              <div>
                <p className="font-semibold text-yellow-800">
                  {totalPending[0].count} data menunggu verifikasi
                </p>
                <p className="text-sm text-yellow-700">Periksa data yang diinput operator Gudep</p>
              </div>
            </div>
            <Link href="/anggota?statusVerifikasi=pending" className="btn-primary text-sm">
              Tinjau
            </Link>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Per Jabatan */}
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">Anggota per Jabatan</h3>
            <div className="space-y-3">
              {perJabatan.map((item) => {
                const pct = totalAnggota[0].count
                  ? Math.round((item.jumlah / totalAnggota[0].count) * 100)
                  : 0;
                return (
                  <div key={item.jabatan}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700">{item.jabatan}</span>
                      <span className="font-medium text-gray-800">{item.jumlah}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Per Gudep */}
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">Anggota per Gugus Depan</h3>
            <div className="space-y-2">
              {perGudep.map((item) => (
                <div key={item.namaPangkalan} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                  <span className="text-sm text-gray-700 truncate pr-2">{item.namaPangkalan}</span>
                  <span className="badge bg-green-100 text-green-800 flex-shrink-0">
                    {item.jumlah} orang
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        {session.role !== "viewer" && (
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">Aksi Cepat</h3>
            <div className="flex flex-wrap gap-3">
              <Link href="/anggota/tambah" className="btn-primary">
                + Tambah Anggota
              </Link>
              <a
                href="/api/export?format=xlsx"
                className="btn-secondary"
              >
                📥 Ekspor Excel
              </a>
              {session.role === "admin_kwarran" && (
                <Link href="/gudep" className="btn-secondary">
                  🏕️ Kelola Gudep
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
