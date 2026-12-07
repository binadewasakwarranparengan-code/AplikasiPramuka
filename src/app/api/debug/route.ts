import { NextResponse } from "next/server";

export async function GET() {
  // Hanya untuk debug - hapus setelah masalah teratasi
  const dbUrl = process.env.DATABASE_URL;
  const jwtSecret = process.env.JWT_SECRET;

  return NextResponse.json({
    db_url_set: !!dbUrl,
    db_url_prefix: dbUrl ? dbUrl.substring(0, 30) + "..." : "NOT SET",
    jwt_set: !!jwtSecret,
    node_env: process.env.NODE_ENV,
  });
}
