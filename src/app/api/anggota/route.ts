import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { anggotaDewasa, pangkalanGudep } from "@/lib/db/schema";
import { getSession } from "@/lib/auth";
import { eq, and, like, or, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") ?? "";
  const gudepId = searchParams.get("gudepId");
  const jabatan = searchParams.get("jabatan");
  const golongan = searchParams.get("golongan");
  const statusAktif = searchParams.get("statusAktif");
  const statusVerifikasi = searchParams.get("statusVerifikasi");

  const conditions = [];

  // Operator gudep hanya bisa lihat data gudepnya sendiri
  if (session.role === "operator_gudep" && session.gudepId) {
    conditions.push(eq(anggotaDewasa.gudepId, session.gudepId));
  } else if (gudepId) {
    conditions.push(eq(anggotaDewasa.gudepId, parseInt(gudepId)));
  }

  if (jabatan) conditions.push(eq(anggotaDewasa.jabatanKepramukaan, jabatan));
  if (golongan) conditions.push(eq(anggotaDewasa.golonganBinaan, golongan));
  if (statusAktif) conditions.push(eq(anggotaDewasa.statusAktif, statusAktif));
  if (statusVerifikasi) conditions.push(eq(anggotaDewasa.statusVerifikasi, statusVerifikasi));

  if (search) {
    conditions.push(
      or(
        like(anggotaDewasa.namaLengkap, `%${search}%`),
        like(pangkalanGudep.namaPangkalan, `%${search}%`),
        like(anggotaDewasa.nta, `%${search}%`)
      )
    );
  }

  const data = await db
    .select({
      id: anggotaDewasa.id,
      gudepId: anggotaDewasa.gudepId,
      namaPangkalan: pangkalanGudep.namaPangkalan,
      nomorGudep: pangkalanGudep.nomorGudep,
      nta: anggotaDewasa.nta,
      namaLengkap: anggotaDewasa.namaLengkap,
      jenisKelamin: anggotaDewasa.jenisKelamin,
      tempatLahir: anggotaDewasa.tempatLahir,
      tanggalLahir: anggotaDewasa.tanggalLahir,
      noHp: anggotaDewasa.noHp,
      jabatanKepramukaan: anggotaDewasa.jabatanKepramukaan,
      golonganBinaan: anggotaDewasa.golonganBinaan,
      jenjangKursus: anggotaDewasa.jenjangKursus,
      tahunKursus: anggotaDewasa.tahunKursus,
      statusAktif: anggotaDewasa.statusAktif,
      statusVerifikasi: anggotaDewasa.statusVerifikasi,
      createdAt: anggotaDewasa.createdAt,
      updatedAt: anggotaDewasa.updatedAt,
    })
    .from(anggotaDewasa)
    .innerJoin(pangkalanGudep, eq(anggotaDewasa.gudepId, pangkalanGudep.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(pangkalanGudep.namaPangkalan, anggotaDewasa.namaLengkap);

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (session.role === "viewer") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();

    // Operator gudep hanya bisa tambah di gudepnya sendiri
    if (session.role === "operator_gudep" && session.gudepId) {
      body.gudepId = session.gudepId;
    }

    const result = await db.insert(anggotaDewasa).values({
      ...body,
      createdBy: session.userId,
      updatedBy: session.userId,
    }).returning();

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/anggota error:", error);
    return NextResponse.json({ message: "Gagal menyimpan data" }, { status: 500 });
  }
}
