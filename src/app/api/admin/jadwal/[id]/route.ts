import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { jadwalKuliahSchema } from "@/lib/validations";
import { revalidateAppRoutes } from "@/lib/revalidate";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = jadwalKuliahSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data jadwal kuliah tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.jadwalKuliah.update({
      where: { id_jadwal: Number(id) },
      data: {
        id_aset: parsed.data.id_aset,
        hari: parsed.data.hari,
        jam_mulai: parsed.data.jam_mulai,
        jam_selesai: parsed.data.jam_selesai,
        mata_kuliah: parsed.data.mata_kuliah || null,
      },
      include: { aset: { include: { gedung: true } } },
    });

    revalidateAppRoutes();
    return NextResponse.json({ jadwal: updated });
  } catch (error) {
    console.error("PATCH /api/admin/jadwal/[id] error:", error);
    return NextResponse.json({ error: "Gagal memperbarui jadwal kuliah." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    await prisma.jadwalKuliah.delete({ where: { id_jadwal: Number(id) } });
    revalidateAppRoutes();
    return NextResponse.json({ message: "Jadwal kuliah berhasil dihapus." });
  } catch (error) {
    console.error("DELETE /api/admin/jadwal/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus jadwal kuliah." }, { status: 500 });
  }
}
