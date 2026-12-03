import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { kategoriSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = kategoriSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data kategori tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.kategori.update({
      where: { id_kategori: Number(id) },
      data: parsed.data,
    });
    return NextResponse.json({ kategori: updated });
  } catch (error) {
    console.error("PATCH /api/admin/kategori/[id] error:", error);
    return NextResponse.json({ error: "Gagal memperbarui kategori." }, { status: 500 });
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
    await prisma.kategori.delete({ where: { id_kategori: Number(id) } });
    return NextResponse.json({ message: "Kategori berhasil dihapus." });
  } catch (error) {
    console.error("DELETE /api/admin/kategori/[id] error:", error);
    return NextResponse.json(
      { error: "Kategori tidak dapat dihapus karena masih digunakan oleh aset." },
      { status: 409 }
    );
  }
}
