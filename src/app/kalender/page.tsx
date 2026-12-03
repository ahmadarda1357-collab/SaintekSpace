import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { autoCompletePastRoomBookings } from "@/lib/workflow";
import { getJakartaNow } from "@/lib/utils";
import { KalenderClient } from "@/components/KalenderClient";

export const dynamic = "force-dynamic";

export default async function KalenderPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/kalender");

  await autoCompletePastRoomBookings(prisma);

  const isPeminjam = user.role === "peminjam";

  const [events, gedungList, kategoriList] = await Promise.all([
    prisma.transaksi.findMany({
      where: {
        status: "Disetujui",
        ...(isPeminjam ? { id_user: user.id_user } : {}),
      },
      include: {
        user: { select: { nama: true, program_studi: true } },
        aset: { include: { gedung: true, kategori: true } },
      },
      orderBy: [{ tgl_mulai: "asc" }, { jam_mulai: "asc" }],
    }),
    prisma.gedung.findMany({ orderBy: { nama_gedung: "asc" } }),
    prisma.kategori.findMany({ orderBy: { nama_kategori: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.55px] text-[#444653]">
          Agenda Tervalidasi /{" "}
          <span className="text-[#00288E]">Kalender</span>
        </p>
        <h1 className="font-manrope mt-1 text-[26px] font-bold leading-[34px] tracking-[-0.6px] text-[#131B2E]">
          Kalender Jadwal Penggunaan Fasilitas
        </h1>
        <p className="mt-1 text-sm text-[#444653]">
          {isPeminjam
            ? "Menampilkan jadwal booking ruangan dan peminjaman barang milik Anda yang telah Disetujui."
            : "Menampilkan seluruh booking ruangan dan peminjaman barang dari seluruh peminjam yang telah Disetujui."}
        </p>
      </div>

      <KalenderClient
        events={events}
        gedungList={gedungList}
        kategoriList={kategoriList}
        defaultDate={getJakartaNow().dateStr}
      />
    </div>
  );
}
