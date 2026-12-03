import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { gedungSchema } from "@/lib/validations";
import { revalidateAppRoutes } from "@/lib/revalidate";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const idGedung = Number(id);
    const body = await request.json();
    const parsed = gedungSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data gedung tidak valid." },
        { status: 400 }
      );
    }

    const updated = await prisma.gedung.update({
      where: { id_gedung: idGedung },
      data: parsed.data,
    });
    revalidateAppRoutes();
    return NextResponse.json({ gedung: updated });
  } catch (error) {
    console.error("PATCH /api/admin/gedung/[id] error:", error);
    return NextResponse.json({ error: "Gagal memperbarui gedung." }, { status: 500 });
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
    await prisma.gedung.delete({ where: { id_gedung: Number(id) } });
    revalidateAppRoutes();
    return NextResponse.json({ message: "Gedung berhasil dihapus." });
  } catch (error) {
    console.error("DELETE /api/admin/gedung/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus gedung." }, { status: 500 });
  }
}
