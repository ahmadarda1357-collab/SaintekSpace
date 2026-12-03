import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { autoCompletePastRoomBookings } from "@/lib/workflow";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ forbidden?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role === "admin_sarana") redirect("/admin");

  await autoCompletePastRoomBookings(prisma);
  const resolvedParams = await searchParams;

  // Isolasi ketat: peminjam hanya melihat statistik & data miliknya sendiri
  const scopeWhere = { id_user: user.id_user };

  const [
    activeBookings,
    activeLoansAgg,
    totalTransaksi,
    approvedCount,
    pendingCount,
    completedCount,
    roomBookings,
    itemLoans,
    recentNotifications,
  ] = await Promise.all([
    prisma.transaksi.count({
      where: {
        ...scopeWhere,
        jenis: "booking",
        status: { in: ["Menunggu", "Disetujui"] },
      },
    }),
    prisma.transaksi.aggregate({
      where: {
        ...scopeWhere,
        jenis: "peminjaman",
        status: { in: ["Menunggu", "Disetujui"] },
      },
      _count: { id_transaksi: true },
      _sum: { jumlah: true },
    }),
    prisma.transaksi.count({ where: scopeWhere }),
    prisma.transaksi.count({
      where: { ...scopeWhere, status: "Disetujui" },
    }),
    prisma.transaksi.count({
      where: { ...scopeWhere, status: "Menunggu" },
    }),
    prisma.transaksi.count({
      where: { ...scopeWhere, status: "Selesai" },
    }),
    prisma.transaksi.findMany({
      where: {
        ...scopeWhere,
        jenis: "booking",
        status: { in: ["Disetujui", "Menunggu"] },
      },
      include: {
        user: { select: { nama: true, program_studi: true } },
        aset: { include: { gedung: true, kategori: true } },
      },
      orderBy: [{ tgl_mulai: "asc" }, { jam_mulai: "asc" }],
      take: 2,
    }),
    prisma.transaksi.findMany({
      where: {
        ...scopeWhere,
        jenis: "peminjaman",
        status: { in: ["Disetujui", "Menunggu"] },
      },
      include: {
        user: { select: { nama: true, program_studi: true } },
        aset: { include: { gedung: true, kategori: true } },
      },
      orderBy: [{ tgl_mulai: "asc" }, { jam_mulai: "asc" }],
      take: 2,
    }),
    prisma.transaksi.findMany({
      where: scopeWhere,
      include: {
        user: { select: { nama: true, program_studi: true } },
        aset: { include: { gedung: true, kategori: true } },
      },
      orderBy: { id_transaksi: "desc" },
      take: 5,
    }),
  ]);

  return (
    <DashboardClient
      user={user}
      forbiddenAlert={resolvedParams.forbidden === "1"}
      stats={{
        activeBookings,
        activeLoans: activeLoansAgg._count.id_transaksi,
        activeLoanUnits: activeLoansAgg._sum.jumlah ?? 0,
        totalTransaksi,
        approvedCount,
        pendingCount,
        completedCount,
      }}
      roomBookings={roomBookings}
      itemLoans={itemLoans}
      recentNotifications={recentNotifications}
    />
  );
}
