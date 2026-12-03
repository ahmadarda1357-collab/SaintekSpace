import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { autoCompletePastRoomBookings } from "@/lib/workflow";
import { getJakartaNow } from "@/lib/utils";
import { AdminPanelClient } from "@/components/AdminPanelClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/admin");
  if (user.role !== "admin_sarana") redirect("/dashboard?forbidden=1");

  await autoCompletePastRoomBookings(prisma);

  const [transaksi, gedung, kategori, aset, jadwal, users] = await Promise.all([
    prisma.transaksi.findMany({
      include: {
        user: { select: { id_user: true, nama: true, email: true, program_studi: true } },
        aset: { include: { gedung: true, kategori: true } },
        pengembalian: true,
      },
      orderBy: { id_transaksi: "desc" },
    }),
    prisma.gedung.findMany({
      include: { _count: { select: { aset: true } } },
      orderBy: { id_gedung: "asc" },
    }),
    prisma.kategori.findMany({
      include: { _count: { select: { aset: true } } },
      orderBy: { id_kategori: "asc" },
    }),
    prisma.aset.findMany({
      include: { gedung: true, kategori: true },
      orderBy: [{ id_kategori: "asc" }, { nama_aset: "asc" }],
    }),
    prisma.jadwalKuliah.findMany({
      include: { aset: { include: { gedung: true } } },
      orderBy: [{ id_aset: "asc" }, { hari: "asc" }, { jam_mulai: "asc" }],
    }),
    prisma.user.findMany({
      select: {
        id_user: true,
        nama: true,
        email: true,
        role: true,
        program_studi: true,
        no_hp: true,
      },
      orderBy: { id_user: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.55px] text-[#444653]">
          Administrasi Sarana &amp; Prasarana FST /{" "}
          <span className="text-[#00288E]">Panel Admin</span>
        </p>
        <h1 className="font-manrope mt-1 text-[26px] font-bold leading-[34px] tracking-[-0.6px] text-[#131B2E]">
          Panel Admin Sarana
        </h1>
        <p className="mt-1 text-sm text-[#444653]">
          Kelola persetujuan pengajuan, pencatatan pengembalian barang, data master aset, jadwal kuliah, dan pengguna.
        </p>
      </div>

      <AdminPanelClient
        initialTransaksi={transaksi}
        initialGedung={gedung}
        initialKategori={kategori}
        initialAset={aset}
        initialJadwal={jadwal}
        initialUsers={users}
        defaultDate={getJakartaNow().dateStr}
      />
    </div>
  );
}
