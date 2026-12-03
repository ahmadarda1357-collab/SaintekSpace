import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkItemAvailabilityDB, checkRoomConflictDB } from "@/lib/scheduling";
import { autoCompletePastRoomBookings } from "@/lib/workflow";

export async function POST(request: Request) {
  try {
    await autoCompletePastRoomBookings(prisma);
    const body = await request.json();
    const id_aset = Number(body.id_aset);
    const tgl_mulai = String(body.tgl_mulai || "");
    const jam_mulai = String(body.jam_mulai || "");
    const tgl_selesai = String(body.tgl_selesai || "");
    const jam_selesai = String(body.jam_selesai || "");
    const jumlah = Number(body.jumlah || 1);

    if (!id_aset || !tgl_mulai || !jam_mulai || !tgl_selesai || !jam_selesai) {
      return NextResponse.json({ ready: false });
    }

    if (`${tgl_selesai}T${jam_selesai}` <= `${tgl_mulai}T${jam_mulai}`) {
      return NextResponse.json({
        ready: true,
        available: false,
        message: "Waktu selesai harus lebih besar dari waktu mulai.",
      });
    }

    const aset = await prisma.aset.findUnique({
      where: { id_aset },
      include: { kategori: true },
    });

    if (!aset) {
      return NextResponse.json({ error: "Aset tidak ditemukan." }, { status: 404 });
    }

    const isRuangan = aset.kategori.nama_kategori.toLowerCase() === "ruangan";
    if (isRuangan) {
      const conflict = await checkRoomConflictDB(prisma, {
        id_aset: aset.id_aset,
        asetKondisi: aset.kondisi,
        asetStatus: aset.status,
        tgl_mulai,
        jam_mulai,
        tgl_selesai,
        jam_selesai,
      });

      return NextResponse.json({
        ready: true,
        jenis: "booking",
        available: !conflict.hasConflict,
        message: conflict.hasConflict
          ? conflict.message
          : "Slot ruangan tersedia dan tidak bentrok dengan jadwal kuliah maupun booking lain.",
      });
    }

    const stockCheck = await checkItemAvailabilityDB(prisma, {
      id_aset: aset.id_aset,
      kapasitas_jumlah: aset.kapasitas_jumlah,
      asetKondisi: aset.kondisi,
      asetStatus: aset.status,
      jumlahDiminta: jumlah,
      tgl_mulai,
      jam_mulai,
      tgl_selesai,
      jam_selesai,
    });

    return NextResponse.json({
      ready: true,
      jenis: "peminjaman",
      available: stockCheck.available,
      sisaStok: stockCheck.sisaStok,
      kapasitasTotal: stockCheck.kapasitasTotal,
      message: stockCheck.available
        ? `Stok tersedia: ${stockCheck.sisaStok} dari ${stockCheck.kapasitasTotal} unit siap dipinjam pada rentang waktu ini.`
        : stockCheck.message,
    });
  } catch (error) {
    console.error("POST /api/transaksi/cek-bentrok error:", error);
    return NextResponse.json({ error: "Gagal mengecek ketersediaan." }, { status: 500 });
  }
}
