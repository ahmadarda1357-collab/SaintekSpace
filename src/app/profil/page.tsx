import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfilClient } from "@/components/ProfilClient";

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const session = await getSessionUser();
  if (!session) redirect("/login?redirect=/profil");

  const [dbUser, totalTransaksi, disetujui, selesai] = await Promise.all([
    prisma.user.findUnique({
      where: { id_user: session.id_user },
      select: {
        id_user: true,
        nama: true,
        email: true,
        role: true,
        program_studi: true,
        no_hp: true,
      },
    }),
    prisma.transaksi.count({ where: { id_user: session.id_user } }),
    prisma.transaksi.count({
      where: { id_user: session.id_user, status: "Disetujui" },
    }),
    prisma.transaksi.count({
      where: { id_user: session.id_user, status: "Selesai" },
    }),
  ]);

  if (!dbUser) redirect("/login");

  return (
    <ProfilClient
      user={dbUser}
      stats={{ totalTransaksi, disetujui, selesai }}
    />
  );
}
