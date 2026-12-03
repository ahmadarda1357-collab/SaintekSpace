import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { autoCompletePastRoomBookings } from "@/lib/workflow";

export async function GET(request: Request) {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    await autoCompletePastRoomBookings(prisma);
    const { searchParams } = new URL(request.url);
    const tglMulai = searchParams.get("tgl_mulai");
    const tglSelesai = searchParams.get("tgl_selesai");
    const idGedung = searchParams.get("gedung");
    const idKategori = searchParams.get("kategori");
    const idAset = searchParams.get("aset");
    const status = searchParams.get("status");

    const transaksi = await prisma.transaksi.findMany({
      where: {
        ...(tglMulai ? { tgl_selesai: { gte: tglMulai } } : {}),
        ...(tglSelesai ? { tgl_mulai: { lte: tglSelesai } } : {}),
        ...(status ? { status: status as "Menunggu" | "Disetujui" | "Ditolak" | "Selesai" } : {}),
        ...(idAset ? { id_aset: Number(idAset) } : {}),
        ...(idGedung || idKategori
          ? {
              aset: {
                ...(idGedung ? { id_gedung: Number(idGedung) } : {}),
                ...(idKategori ? { id_kategori: Number(idKategori) } : {}),
              },
            }
          : {}),
      },
      include: {
        user: {
          select: { id_user: true, nama: true, email: true, program_studi: true },
        },
        aset: {
          include: { gedung: true, kategori: true },
        },
        pengembalian: true,
      },
      orderBy: [{ tgl_mulai: "desc" }, { id_transaksi: "desc" }],
    });

    const totalTransaksi = transaksi.length;
    const totalBooking = transaksi.filter((t) => t.jenis === "booking").length;
    const totalPeminjaman = transaksi.filter((t) => t.jenis === "peminjaman").length;
    const totalDisetujuiAtauSelesai = transaksi.filter(
      (t) => t.status === "Disetujui" || t.status === "Selesai"
    ).length;
    const rasioPersetujuan =
      totalTransaksi > 0
        ? Math.round((totalDisetujuiAtauSelesai / totalTransaksi) * 100)
        : 0;
    const totalKembaliRusak = transaksi.filter(
      (t) => t.pengembalian?.kondisi_kembali === "rusak"
    ).length;

    const gedungMap = new Map<string, { gedung: string; booking: number; peminjaman: number; total: number }>();
    const asetMap = new Map<string, { aset: string; kategori: string; total: number }>();

    for (const tx of transaksi) {
      const gName = tx.aset.gedung.nama_gedung;
      const gEntry = gedungMap.get(gName) || { gedung: gName, booking: 0, peminjaman: 0, total: 0 };
      if (tx.jenis === "booking") gEntry.booking += 1;
      else gEntry.peminjaman += 1;
      gEntry.total += 1;
      gedungMap.set(gName, gEntry);

      const aName = tx.aset.nama_aset;
      const aEntry = asetMap.get(aName) || {
        aset: aName,
        kategori: tx.aset.kategori.nama_kategori,
        total: 0,
      };
      aEntry.total += 1;
      asetMap.set(aName, aEntry);
    }

    const chartPerGedung = Array.from(gedungMap.values());
    const chartPerAset = Array.from(asetMap.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);

    const asetTerpopuler = chartPerAset[0]?.aset || "-";

    return NextResponse.json({
      kpi: {
        totalTransaksi,
        totalBooking,
        totalPeminjaman,
        rasioPersetujuan,
        asetTerpopuler,
        totalKembaliRusak,
      },
      chartPerGedung,
      chartPerAset,
      transaksi,
    });
  } catch (error) {
    console.error("GET /api/laporan error:", error);
    return NextResponse.json({ error: "Gagal memuat data laporan." }, { status: 500 });
  }
}
