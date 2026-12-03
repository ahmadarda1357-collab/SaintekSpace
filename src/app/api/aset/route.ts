import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { autoCompletePastRoomBookings } from "@/lib/workflow";
import { getJakartaNow } from "@/lib/utils";
import { combineDateTime, isTimeOverlap } from "@/lib/scheduling";

export async function GET(request: Request) {
  try {
    await autoCompletePastRoomBookings(prisma);
    const { searchParams } = new URL(request.url);
    const gedungId = searchParams.get("gedung");
    const kategoriId = searchParams.get("kategori");
    const status = searchParams.get("status");
    const query = searchParams.get("q")?.trim().toLowerCase();

    const { dateStr, timeStr } = getJakartaNow();
    const nowFull = combineDateTime(dateStr, timeStr);

    const [asets, gedungList, kategoriList, activeTx] = await Promise.all([
      prisma.aset.findMany({
        where: {
          ...(gedungId ? { id_gedung: Number(gedungId) } : {}),
          ...(kategoriId ? { id_kategori: Number(kategoriId) } : {}),
          ...(status ? { status } : {}),
        },
        include: {
          gedung: true,
          kategori: true,
          _count: {
            select: {
              jadwal_kuliah: true,
            },
          },
        },
        orderBy: [{ id_kategori: "asc" }, { nama_aset: "asc" }],
      }),
      prisma.gedung.findMany({ orderBy: { nama_gedung: "asc" } }),
      prisma.kategori.findMany({ orderBy: { nama_kategori: "asc" } }),
      prisma.transaksi.findMany({
        where: { status: "Disetujui" },
        select: {
          id_aset: true,
          jenis: true,
          tgl_mulai: true,
          jam_mulai: true,
          tgl_selesai: true,
          jam_selesai: true,
          jumlah: true,
        },
      }),
    ]);

    const enriched = asets
      .filter((a) => !query || a.nama_aset.toLowerCase().includes(query))
      .map((a) => {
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
          sedang_dipakai_hari_ini: sedangDipakai,
          sisa_tersedia: sisaTersedia,
        };
      });

    return NextResponse.json({
      asets: enriched,
      gedungList,
      kategoriList,
    });
  } catch (error) {
    console.error("GET /api/aset error:", error);
    return NextResponse.json({ error: "Gagal memuat daftar aset." }, { status: 500 });
  }
}
