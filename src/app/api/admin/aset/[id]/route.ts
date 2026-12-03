import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { asetSchema } from "@/lib/validations";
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
    const parsed = asetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data aset tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.aset.update({
      where: { id_aset: Number(id) },
      data: {
        ...parsed.data,
        gambar: parsed.data.gambar || null,
      },
      include: { gedung: true, kategori: true },
    });
    revalidateAppRoutes();
    return NextResponse.json({ aset: updated });
  } catch (error) {
    console.error("PATCH /api/admin/aset/[id] error:", error);
    return NextResponse.json({ error: "Gagal memperbarui aset." }, { status: 500 });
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
    await prisma.aset.delete({ where: { id_aset: Number(id) } });
    revalidateAppRoutes();
    return NextResponse.json({ message: "Aset berhasil dihapus." });
  } catch (error) {
    console.error("DELETE /api/admin/aset/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus aset." }, { status: 500 });
  }
}
