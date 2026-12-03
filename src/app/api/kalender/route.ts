import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { autoCompletePastRoomBookings } from "@/lib/workflow";

export async function GET(request: Request) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    await autoCompletePastRoomBookings(prisma);
    const { searchParams } = new URL(request.url);
    const idGedung = searchParams.get("gedung");
    const idKategori = searchParams.get("kategori");

    const events = await prisma.transaksi.findMany({
      where: {
        status: "Disetujui",
        ...(session.role === "peminjam" ? { id_user: session.id_user } : {}),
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
          select: {
            nama: true,
            program_studi: true,
          },
        },
        aset: {
          include: {
            gedung: true,
            kategori: true,
          },
        },
      },
      orderBy: [{ tgl_mulai: "asc" }, { jam_mulai: "asc" }],
    });

    return NextResponse.json({ events });
  } catch (error) {
    console.error("GET /api/kalender error:", error);
    return NextResponse.json({ error: "Gagal memuat kalender jadwal." }, { status: 500 });
  }
}
