import { NextResponse } from "next/server";
import { getSessionUser, type SessionPayload } from "./auth";
import { hasRole, type UserRole } from "./rbac";

export async function requireAuth(
  allowedRoles?: UserRole[]
): Promise<
  | { session: SessionPayload; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse }
> {
  const session = await getSessionUser();
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { error: "Sesi tidak ditemukan. Silakan login terlebih dahulu." },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !hasRole(session.role, allowedRoles)) {
    return {
      errorResponse: NextResponse.json(
        { error: "Anda tidak memiliki hak akses untuk tindakan ini." },
        { status: 403 }
      ),
    };
  }

  return { session };
}
