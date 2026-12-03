import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { pengembalianSchema } from "@/lib/validations";
import { validateStatusTransition } from "@/lib/workflow";
import { revalidateAppRoutes } from "@/lib/revalidate";

export async function POST(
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
    const parsed = pengembalianSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data pengembalian tidak valid." },
        { status: 400 }
      );
    }

    const existing = await prisma.transaksi.findUnique({
      where: { id_transaksi: idTransaksi },
      include: { pengembalian: true, aset: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    }

    if (existing.jenis !== "peminjaman") {
      return NextResponse.json(
        { error: "Pencatatan pengembalian hanya berlaku untuk peminjaman barang." },
        { status: 400 }
      );
    }

    if (existing.pengembalian) {
      return NextResponse.json(
        { error: "Pengembalian untuk transaksi ini sudah pernah dicatat." },
        { status: 409 }
      );
    }

    const transition = validateStatusTransition({
      currentStatus: existing.status,
      nextStatus: "Selesai",
      jenis: existing.jenis,
      viaPengembalian: true,
    });

    if (!transition.valid) {
      return NextResponse.json({ error: transition.error }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const pengembalian = await tx.pengembalian.create({
        data: {
          id_transaksi: idTransaksi,
          tgl_kembali: parsed.data.tgl_kembali,
          kondisi_kembali: parsed.data.kondisi_kembali,
          catatan: parsed.data.catatan || null,
        },
      });

      const transaksi = await tx.transaksi.update({
        where: { id_transaksi: idTransaksi },
        data: { status: "Selesai" },
      });

      if (parsed.data.kondisi_kembali === "rusak" && parsed.data.perbarui_kondisi_aset) {
        await tx.aset.update({
          where: { id_aset: existing.id_aset },
          data: { kondisi: "Perlu Perawatan" },
        });
      }

      return { pengembalian, transaksi };
    });

    revalidateAppRoutes();
    return NextResponse.json(
      {
        message: "Pengembalian barang berhasil dicatat dan status transaksi menjadi Selesai.",
        ...result,
        peringatanKerusakan:
          parsed.data.kondisi_kembali === "rusak"
            ? "Barang dikembalikan dalam kondisi rusak. Pastikan kondisi aset telah diperiksa/diperbarui."
            : null,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/transaksi/[id]/pengembalian error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mencatat pengembalian." },
      { status: 500 }
    );
  }
}
