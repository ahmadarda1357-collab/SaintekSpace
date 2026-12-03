import { SignJWT, jwtVerify } from "jose";
import type { UserRole } from "./rbac";

export const COOKIE_NAME = "saintek_session";

export interface SessionPayload {
  id_user: number;
  nama: string;
  email: string;
  role: UserRole;
  program_studi: string;
}

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "saintek-space-fst-uin-walisongo-semarang-2026-secret-key";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.id_user !== "number" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }
    return {
      id_user: payload.id_user,
      nama: String(payload.nama ?? ""),
      email: payload.email,
      role: payload.role as UserRole,
      program_studi: String(payload.program_studi ?? ""),
    };
  } catch {
    return null;
  }
}
