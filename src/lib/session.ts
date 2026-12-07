/**
 * File ini HANYA berisi fungsi JWT yang aman untuk Edge Runtime.
 * Tidak boleh import 'path', 'fs', atau driver database apapun.
 */
import { SignJWT, jwtVerify } from "jose";

export interface SessionPayload {
  userId: number;
  email: string;
  role: string;
  namaTampilan: string;
  gudepId: number | null;
}

function getSecret() {
  return new TextEncoder().encode(
    process.env.JWT_SECRET ?? "fallback-secret-dev-only-32chars!!"
  );
}

export async function signToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getSecret());
}

export async function verifyToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}
