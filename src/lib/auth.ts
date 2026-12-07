/**
 * auth.ts — hanya untuk Server Components & API Routes (Node.js runtime).
 * Middleware harus import dari session.ts, bukan file ini.
 */
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { db } from "./db";
import { users } from "./db/schema";
import { eq } from "drizzle-orm";
import { signToken, verifyToken } from "./session";

// Re-export agar kode yang sudah import dari auth.ts tetap berjalan
export type { SessionPayload } from "./session";
export { signToken, verifyToken } from "./session";

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function login(email: string, password: string) {
  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  if (!user || !user.isActive) return null;

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;

  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    namaTampilan: user.namaTampilan,
    gudepId: user.gudepId ?? null,
  };

  const token = await signToken(payload);
  return { token, user: payload };
}

export function checkRole(session: { role: string } | null, roles: string[]): boolean {
  if (!session) return false;
  return roles.includes(session.role);
}
