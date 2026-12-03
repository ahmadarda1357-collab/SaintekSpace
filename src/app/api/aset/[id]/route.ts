import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { autoCompletePastRoomBookings } from "@/lib/workflow";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await autoCompletePastRoomBookings(prisma);
    const { id } = await context.params;
    const idAset = Number(id);
    if (!Number.isInteger(idAset) || idAset <= 0) {
      return NextResponse.json({ error: "ID aset tidak valid." }, { status: 400 });
    }

    const aset = await prisma.aset.findUnique({
      where: { id_aset: idAset },
      include: {
        gedung: true,
        kategori: true,
        jadwal_kuliah: {
          orderBy: [{ hari: "asc" }, { jam_mulai: "asc" }],
        },
        transaksi: {
          where: { status: { in: ["Menunggu", "Disetujui"] } },
          select: {
            id_transaksi: true,
            jenis: true,
            tgl_mulai: true,
            jam_mulai: true,
            tgl_selesai: true,
            jam_selesai: true,
            jumlah: true,
            status: true,
            keperluan: true,
          },
          orderBy: [{ tgl_mulai: "asc" }, { jam_mulai: "asc" }],
        },
      },
    });

    if (!aset) {
      return NextResponse.json({ error: "Aset tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ aset });
  } catch (error) {
    console.error("GET /api/aset/[id] error:", error);
    return NextResponse.json({ error: "Gagal memuat detail aset." }, { status: 500 });
  }
}
