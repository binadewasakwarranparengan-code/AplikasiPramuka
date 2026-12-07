import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { pangkalanGudep } from "@/lib/db/schema";
import { getSession } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const data = await db.select().from(pangkalanGudep).orderBy(pangkalanGudep.namaPangkalan);
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin_kwarran") {
    return NextResponse.json({ message: "Hanya Admin yang dapat menambah Gudep" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const result = await db.insert(pangkalanGudep).values(body).returning();
    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/gudep error:", error);
    return NextResponse.json({ message: "Gagal menyimpan data" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin_kwarran") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { id, ...data } = body;
    const result = await db.update(pangkalanGudep).set(data).where(eq(pangkalanGudep.id, id)).returning();
    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("PUT /api/gudep error:", error);
    return NextResponse.json({ message: "Gagal memperbarui data" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (session.role !== "admin_kwarran") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ message: "ID diperlukan" }, { status: 400 });

  await db.delete(pangkalanGudep).where(eq(pangkalanGudep.id, parseInt(id)));
  return NextResponse.json({ message: "Berhasil dihapus" });
}
