import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { autoCompletePastRoomBookings } from "@/lib/workflow";
import { canViewReports } from "@/lib/rbac";
import { LaporanClient } from "@/components/LaporanClient";

export const dynamic = "force-dynamic";

export default async function LaporanPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/laporan");
  if (!canViewReports(user.role)) redirect("/dashboard?forbidden=1");

  await autoCompletePastRoomBookings(prisma);

  const [transaksi, gedungList, kategoriList, asetList] = await Promise.all([
    prisma.transaksi.findMany({
      include: {
        user: { select: { nama: true, program_studi: true } },
        aset: { include: { gedung: true, kategori: true } },
        pengembalian: {
          select: { tgl_kembali: true, kondisi_kembali: true },
        },
      },
      orderBy: [{ tgl_mulai: "desc" }, { id_transaksi: "desc" }],
    }),
    prisma.gedung.findMany({ orderBy: { nama_gedung: "asc" } }),
    prisma.kategori.findMany({ orderBy: { nama_kategori: "asc" } }),
    prisma.aset.findMany({
      select: { id_aset: true, nama_aset: true },
      orderBy: { nama_aset: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="no-print">
        <p className="text-[11px] font-semibold uppercase tracking-[0.55px] text-[#444653]">
          Analitik &amp; Pelaporan /{" "}
          <span className="text-[#00288E]">Rekapitulasi</span>
        </p>
        <h1 className="font-manrope mt-1 text-[26px] font-bold leading-[34px] tracking-[-0.6px] text-[#131B2E]">
          Laporan &amp; Rekapitulasi Penggunaan Fasilitas
        </h1>
        <p className="mt-1 text-sm text-[#444653]">
          Rekap peminjaman barang dan booking ruangan Fakultas Sains dan Teknologi UIN Walisongo Semarang.
        </p>
      </div>

      <LaporanClient
        initialTransaksi={transaksi}
        gedungList={gedungList}
        kategoriList={kategoriList}
        asetList={asetList}
      />
    </div>
  );
}
