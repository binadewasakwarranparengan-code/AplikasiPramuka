import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { anggotaDewasa, pangkalanGudep } from "@/lib/db/schema";
import { getSession } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const anggota = await db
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

  if (!anggota.length) {
    return NextResponse.json({ message: "Data tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json(anggota[0]);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (session.role === "viewer") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await request.json();

  // Operator gudep hanya bisa edit data di gudepnya
  if (session.role === "operator_gudep" && session.gudepId) {
    const existing = await db.select().from(anggotaDewasa)
      .where(eq(anggotaDewasa.id, parseInt(id))).limit(1);
    if (!existing.length || existing[0].gudepId !== session.gudepId) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
  }

  try {
    const result = await db
      .update(anggotaDewasa)
      .set({ ...body, updatedBy: session.userId, updatedAt: new Date().toISOString() })
      .where(eq(anggotaDewasa.id, parseInt(id)))
      .returning();

    if (!result.length) {
      return NextResponse.json({ message: "Data tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("PUT /api/anggota/[id] error:", error);
    return NextResponse.json({ message: "Gagal memperbarui data" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin_kwarran") {
    return NextResponse.json({ message: "Hanya Admin yang dapat menghapus data" }, { status: 403 });
  }

  const { id } = await params;
  const result = await db
    .delete(anggotaDewasa)
    .where(eq(anggotaDewasa.id, parseInt(id)))
    .returning();

  if (!result.length) {
    return NextResponse.json({ message: "Data tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({ message: "Data berhasil dihapus" });
}
