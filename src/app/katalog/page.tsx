import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { autoCompletePastRoomBookings } from "@/lib/workflow";
import { getJakartaNow } from "@/lib/utils";
import { combineDateTime, isTimeOverlap } from "@/lib/scheduling";
import { KatalogClient } from "@/components/KatalogClient";

export const dynamic = "force-dynamic";

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ gedung?: string; tab?: string; q?: string }>;
}) {
  await autoCompletePastRoomBookings(prisma);
  const [user, resolvedParams] = await Promise.all([
    getSessionUser(),
    searchParams,
  ]);
  const { dateStr, timeStr } = getJakartaNow();
  const nowFull = combineDateTime(dateStr, timeStr);

  const [asets, gedungList, kategoriList, activeTx] = await Promise.all([
    prisma.aset.findMany({
      include: {
        gedung: true,
        kategori: true,
        _count: { select: { jadwal_kuliah: true } },
      },
      orderBy: [{ id_kategori: "asc" }, { nama_aset: "asc" }],
    }),
    prisma.gedung.findMany({ orderBy: { id_gedung: "asc" } }),
    prisma.kategori.findMany({ orderBy: { nama_kategori: "asc" } }),
    prisma.transaksi.findMany({
      where: { status: "Disetujui" },
      select: {
        id_aset: true,
        tgl_mulai: true,
        jam_mulai: true,
        tgl_selesai: true,
        jam_selesai: true,
        jumlah: true,
      },
    }),
  ]);

  const enrichedAsets = asets.map((a) => {
    const sedangDipakai = activeTx
      .filter(
        (tx) =>
          tx.id_aset === a.id_aset &&
          isTimeOverlap(
            nowFull,
            combineDateTime(dateStr, "23:59"),
            combineDateTime(tx.tgl_mulai, tx.jam_mulai),
            combineDateTime(tx.tgl_selesai, tx.jam_selesai)
          )
      )
      .reduce((sum, tx) => sum + tx.jumlah, 0);

    const isBarang = a.kategori.nama_kategori.toLowerCase() === "barang";
    const sisaTersedia = isBarang
      ? Math.max(0, a.kapasitas_jumlah - sedangDipakai)
      : a.status === "Tersedia"
        ? 1
        : 0;

    return {
      ...a,
      sisa_tersedia: sisaTersedia,
    };
  });

  const todaySessionsCount = activeTx.filter(
    (tx) => tx.tgl_mulai <= dateStr && tx.tgl_selesai >= dateStr
  ).length;

  const initialTab =
    resolvedParams.tab === "barang"
      ? "barang"
      : resolvedParams.tab === "semua"
        ? "semua"
        : "ruangan";

  return (
    <div className="mx-auto max-w-[1600px]">
      <KatalogClient
        initialAsets={enrichedAsets}
        gedungList={gedungList}
        kategoriList={kategoriList}
        initialGedungFilter={resolvedParams.gedung || ""}
        initialTab={initialTab}
        initialQuery={resolvedParams.q || ""}
        todaySessionsCount={todaySessionsCount}
        isLoggedIn={Boolean(user)}
      />
    </div>
  );
}
