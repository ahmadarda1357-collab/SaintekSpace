import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeRoomSlots, evaluateItemAvailability } from "@/lib/scheduling";
import { autoCompletePastRoomBookings } from "@/lib/workflow";
import { getIndonesianDayName, getJakartaNow } from "@/lib/utils";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await autoCompletePastRoomBookings(prisma);
    const { id } = await context.params;
    const idAset = Number(id);
    if (!Number.isInteger(idAset) || idAset <= 0) {
      return NextResponse.json({ error: "ID aset tidak valid." }, { status: 400 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date") || getJakartaNow().dateStr;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: "Format tanggal harus YYYY-MM-DD." }, { status: 400 });
    }

    const aset = await prisma.aset.findUnique({
      where: { id_aset: idAset },
      include: {
        kategori: true,
        jadwal_kuliah: true,
        transaksi: {
          where: { status: { in: ["Menunggu", "Disetujui"] } },
        },
      },
    });

    if (!aset) {
      return NextResponse.json({ error: "Aset tidak ditemukan." }, { status: 404 });
    }

    const isRuangan = aset.kategori.nama_kategori.toLowerCase() === "ruangan";
    const hari = getIndonesianDayName(date);

    if (isRuangan) {
      const slots = computeRoomSlots({
        date,
        jadwals: aset.jadwal_kuliah,
        transaksi: aset.transaksi,
      });

      const jadwalHariIni = aset.jadwal_kuliah
        .filter((j) => j.hari.toLowerCase() === hari.toLowerCase())
        .sort((a, b) => a.jam_mulai.localeCompare(b.jam_mulai));

      const transaksiHariIni = aset.transaksi.filter(
        (tx) => tx.tgl_mulai <= date && tx.tgl_selesai >= date
      );

      return NextResponse.json({
        date,
        hari,
        kategori: "Ruangan",
        slots,
        jadwalHariIni,
        transaksiHariIni,
      });
    }

    const tglSelesai = searchParams.get("tgl_selesai") || date;
    const jamMulai = searchParams.get("jam_mulai") || "07:00";
    const jamSelesai = searchParams.get("jam_selesai") || "21:00";

    const availability = evaluateItemAvailability({
      kapasitas_jumlah: aset.kapasitas_jumlah,
      kondisi: aset.kondisi,
      status: aset.status,
      jumlahDiminta: 1,
      tgl_mulai: date,
      jam_mulai: jamMulai,
      tgl_selesai: tglSelesai,
      jam_selesai: jamSelesai,
      existingTransaksi: aset.transaksi,
    });

    return NextResponse.json({
      date,
      hari,
      kategori: "Barang",
      availability,
    });
  } catch (error) {
    console.error("GET /api/aset/[id]/slots error:", error);
    return NextResponse.json({ error: "Gagal memuat slot ketersediaan." }, { status: 500 });
  }
}
