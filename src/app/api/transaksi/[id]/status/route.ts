import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { statusUpdateSchema } from "@/lib/validations";
import { validateStatusTransition } from "@/lib/workflow";
import { checkItemAvailabilityDB, checkRoomConflictDB } from "@/lib/scheduling";
import { revalidateAppRoutes } from "@/lib/revalidate";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const idTransaksi = Number(id);
    if (!Number.isInteger(idTransaksi) || idTransaksi <= 0) {
      return NextResponse.json({ error: "ID transaksi tidak valid." }, { status: 400 });
    }

    const body = await request.json();
    const parsed = statusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data perubahan status tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.transaksi.findUnique({
      where: { id_transaksi: idTransaksi },
      include: { aset: { include: { kategori: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    }

    const transition = validateStatusTransition({
      currentStatus: existing.status,
      nextStatus: parsed.data.status,
      jenis: existing.jenis,
      catatanAdmin: parsed.data.catatan_admin,
      viaPengembalian: false,
    });

    if (!transition.valid) {
      return NextResponse.json({ error: transition.error }, { status: 400 });
    }

    // Re-verifikasi bentrok sebelum menyetujui agar aman dari race condition
    if (parsed.data.status === "Disetujui") {
      if (existing.jenis === "booking") {
        const conflict = await checkRoomConflictDB(prisma, {
          id_aset: existing.id_aset,
          asetKondisi: existing.aset.kondisi,
          asetStatus: existing.aset.status,
          tgl_mulai: existing.tgl_mulai,
          jam_mulai: existing.jam_mulai,
          tgl_selesai: existing.tgl_selesai,
          jam_selesai: existing.jam_selesai,
          excludeTransaksiId: existing.id_transaksi,
        });
        if (conflict.hasConflict) {
          return NextResponse.json({ error: conflict.message }, { status: 409 });
        }
      } else {
        const stock = await checkItemAvailabilityDB(prisma, {
          id_aset: existing.id_aset,
          kapasitas_jumlah: existing.aset.kapasitas_jumlah,
          asetKondisi: existing.aset.kondisi,
          asetStatus: existing.aset.status,
          jumlahDiminta: existing.jumlah,
          tgl_mulai: existing.tgl_mulai,
          jam_mulai: existing.jam_mulai,
          tgl_selesai: existing.tgl_selesai,
          jam_selesai: existing.jam_selesai,
          excludeTransaksiId: existing.id_transaksi,
        });
        if (!stock.available) {
          return NextResponse.json({ error: stock.message }, { status: 409 });
        }
      }
    }

    const updated = await prisma.transaksi.update({
      where: { id_transaksi: idTransaksi },
      data: {
        status: parsed.data.status,
        ...(parsed.data.catatan_admin !== undefined
          ? { catatan_admin: parsed.data.catatan_admin || null }
          : {}),
      },
      include: {
        user: { select: { id_user: true, nama: true, email: true, program_studi: true } },
        aset: { include: { gedung: true, kategori: true } },
        pengembalian: true,
      },
    });

    revalidateAppRoutes();
    return NextResponse.json({
      message: `Status transaksi berhasil diperbarui menjadi ${parsed.data.status}.`,
      transaksi: updated,
    });
  } catch (error) {
    console.error("PATCH /api/transaksi/[id]/status error:", error);
    return NextResponse.json({ error: "Gagal memperbarui status transaksi." }, { status: 500 });
  }
}
