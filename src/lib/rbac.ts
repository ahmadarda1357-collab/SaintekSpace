export type UserRole = "peminjam" | "admin_sarana";

export const ROLE_LABELS: Record<UserRole, string> = {
  peminjam: "Peminjam (Mahasiswa/Ormawa/Dosen)",
  admin_sarana: "Admin Sarana & Prasarana",
};

/**
 * Daftar awalan rute halaman aplikasi yang membutuhkan login & role tertentu.
 */
export const PROTECTED_ROUTE_ROLES: Array<{
  prefix: string;
  roles: UserRole[];
}> = [
  { prefix: "/dashboard", roles: ["peminjam", "admin_sarana"] },
  { prefix: "/ajukan", roles: ["peminjam"] },
  { prefix: "/kalender", roles: ["peminjam", "admin_sarana"] },
  { prefix: "/riwayat", roles: ["peminjam", "admin_sarana"] },
  { prefix: "/profil", roles: ["peminjam", "admin_sarana"] },
  { prefix: "/admin", roles: ["admin_sarana"] },
  { prefix: "/laporan", roles: ["admin_sarana"] },
];

export function hasRole(role: string | undefined | null, allowed: UserRole[]): boolean {
  if (!role) return false;
  return allowed.includes(role as UserRole);
}

export function canAccessRoute(pathname: string, role: string | undefined | null): boolean {
  const matched = PROTECTED_ROUTE_ROLES.find(
    (entry) => pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
  );
  if (!matched) return true;
  return hasRole(role, matched.roles);
}

export function canSubmitTransaction(role: string | undefined | null): boolean {
  return hasRole(role, ["peminjam"]);
}

export function canApproveOrManageReturn(role: string | undefined | null): boolean {
  return hasRole(role, ["admin_sarana"]);
}

export function canManageMasterData(role: string | undefined | null): boolean {
  return hasRole(role, ["admin_sarana"]);
}

export function canViewAllTransactions(role: string | undefined | null): boolean {
  return hasRole(role, ["admin_sarana"]);
}

export function canViewReports(role: string | undefined | null): boolean {
  return hasRole(role, ["admin_sarana"]);
}
