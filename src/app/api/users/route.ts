import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users, pangkalanGudep } from "@/lib/db/schema";
import { getSession } from "@/lib/auth";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin_kwarran") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const data = await db
    .select({
      id: users.id,
      email: users.email,
      namaTampilan: users.namaTampilan,
      role: users.role,
      gudepId: users.gudepId,
      namaPangkalan: pangkalanGudep.namaPangkalan,
      isActive: users.isActive,
      createdAt: users.createdAt,
    })
    .from(users)
    .leftJoin(pangkalanGudep, eq(users.gudepId, pangkalanGudep.id))
    .orderBy(users.namaTampilan);

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin_kwarran") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { email, password, namaTampilan, role, gudepId } = body;

    if (!email || !password || !namaTampilan) {
      return NextResponse.json({ message: "Data tidak lengkap" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await db.insert(users).values({
      email,
      passwordHash,
      namaTampilan,
      role: role ?? "operator_gudep",
      gudepId: gudepId ?? null,
    }).returning();

    return NextResponse.json(result[0], { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message.includes("UNIQUE")) {
      return NextResponse.json({ message: "Email sudah digunakan" }, { status: 409 });
    }
    return NextResponse.json({ message: "Gagal menyimpan" }, { status: 500 });
  }
}
