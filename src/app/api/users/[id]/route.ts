import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getSession } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "admin_kwarran") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();

  const result = await db
    .update(users)
    .set({ isActive: body.isActive, updatedAt: new Date().toISOString() })
    .where(eq(users.id, parseInt(id)))
    .returning();

  return NextResponse.json(result[0]);
}
