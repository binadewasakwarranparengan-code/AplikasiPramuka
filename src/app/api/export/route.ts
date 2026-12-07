import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { anggotaDewasa, pangkalanGudep } from "@/lib/db/schema";
import { getSession } from "@/lib/auth";
import { eq, and, like, or } from "drizzle-orm";
import * as XLSX from "xlsx";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "xlsx";
  const gudepId = searchParams.get("gudepId");
  const jabatan = searchParams.get("jabatan");
  const statusAktif = searchParams.get("statusAktif");

  const conditions = [];
  if (session.role === "operator_gudep" && session.gudepId) {
    conditions.push(eq(anggotaDewasa.gudepId, session.gudepId));
  } else if (gudepId) {
    conditions.push(eq(anggotaDewasa.gudepId, parseInt(gudepId)));
  }
  if (jabatan) conditions.push(eq(anggotaDewasa.jabatanKepramukaan, jabatan));
  if (statusAktif) conditions.push(eq(anggotaDewasa.statusAktif, statusAktif));

  const data = await db
    .select({
      namaLengkap: anggotaDewasa.namaLengkap,
      jenisKelamin: anggotaDewasa.jenisKelamin,
      tempatLahir: anggotaDewasa.tempatLahir,
      tanggalLahir: anggotaDewasa.tanggalLahir,
      noHp: anggotaDewasa.noHp,
      namaPangkalan: pangkalanGudep.namaPangkalan,
      nomorGudep: pangkalanGudep.nomorGudep,
      jabatanKepramukaan: anggotaDewasa.jabatanKepramukaan,
      golonganBinaan: anggotaDewasa.golonganBinaan,
      jenjangKursus: anggotaDewasa.jenjangKursus,
      tahunKursus: anggotaDewasa.tahunKursus,
      statusAktif: anggotaDewasa.statusAktif,
      nta: anggotaDewasa.nta,
      alamat: anggotaDewasa.alamat,
    })
    .from(anggotaDewasa)
    .innerJoin(pangkalanGudep, eq(anggotaDewasa.gudepId, pangkalanGudep.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(pangkalanGudep.namaPangkalan, anggotaDewasa.namaLengkap);

  // Format data untuk Excel
  const rows = data.map((d, i) => ({
    "No": i + 1,
    "NTA": d.nta ?? "",
    "Nama Lengkap": d.namaLengkap,
    "L/P": d.jenisKelamin,
    "Tempat Lahir": d.tempatLahir ?? "",
    "Tanggal Lahir": d.tanggalLahir ?? "",
    "No HP": d.noHp ?? "",
    "Gugus Depan": d.nomorGudep ? `${d.nomorGudep} - ${d.namaPangkalan}` : d.namaPangkalan,
    "Jabatan": d.jabatanKepramukaan,
    "Golongan Binaan": d.golonganBinaan ?? "",
    "Jenjang Kursus": d.jenjangKursus ?? "",
    "Tahun Kursus": d.tahunKursus ?? "",
    "Status": d.statusAktif === "aktif" ? "Aktif" : "Nonaktif",
    "Alamat": d.alamat ?? "",
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Data Anggota Dewasa");

  // Set lebar kolom
  ws["!cols"] = [
    { wch: 4 }, { wch: 15 }, { wch: 30 }, { wch: 5 }, { wch: 15 },
    { wch: 15 }, { wch: 15 }, { wch: 30 }, { wch: 20 }, { wch: 15 },
    { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 30 },
  ];

  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  const fileName = `data-anggota-dewasa-kwarran-parengan-${new Date().toISOString().split("T")[0]}.xlsx`;

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  });
}
