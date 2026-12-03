import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { adminUserUpdateSchema } from "@/lib/validations";
import { hashPassword } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const idUser = Number(id);
    const body = await request.json();
    const parsed = adminUserUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data pengguna tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const conflict = await prisma.user.findFirst({
      where: { email, id_user: { not: idUser } },
    });
    if (conflict) {
      return NextResponse.json({ error: "Email sudah digunakan pengguna lain." }, { status: 409 });
    }

    const data: Record<string, unknown> = {
      nama: parsed.data.nama,
      email,
      role: parsed.data.role,
      program_studi: parsed.data.program_studi,
      no_hp: parsed.data.no_hp,
    };

    if (parsed.data.password && parsed.data.password.length >= 6) {
      data.password = await hashPassword(parsed.data.password);
    }

    const updated = await prisma.user.update({
      where: { id_user: idUser },
      data,
      select: {
        id_user: true,
        nama: true,
        email: true,
        role: true,
        program_studi: true,
        no_hp: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("PATCH /api/admin/users/[id] error:", error);
    return NextResponse.json({ error: "Gagal memperbarui pengguna." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const idUser = Number(id);
    if (idUser === session.id_user) {
      return NextResponse.json(
        { error: "Tidak dapat menghapus akun yang sedang digunakan." },
        { status: 400 }
      );
    }

    await prisma.user.delete({ where: { id_user: idUser } });
    return NextResponse.json({ message: "Pengguna berhasil dihapus." });
  } catch (error) {
    console.error("DELETE /api/admin/users/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus pengguna." }, { status: 500 });
  }
}
