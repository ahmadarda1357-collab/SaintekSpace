import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { adminUserCreateSchema } from "@/lib/validations";
import { hashPassword } from "@/lib/auth";

export async function GET() {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  const users = await prisma.user.findMany({
    select: {
      id_user: true,
      nama: true,
      email: true,
      role: true,
      program_studi: true,
      no_hp: true,
      _count: { select: { transaksi: true } },
    },
    orderBy: { id_user: "asc" },
  });
  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = adminUserCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data pengguna tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email sudah digunakan." }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const created = await prisma.user.create({
      data: {
        nama: parsed.data.nama,
        email,
        password: passwordHash,
        role: parsed.data.role,
        program_studi: parsed.data.program_studi,
        no_hp: parsed.data.no_hp,
      },
      select: {
        id_user: true,
        nama: true,
        email: true,
        role: true,
        program_studi: true,
        no_hp: true,
      },
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/users error:", error);
    return NextResponse.json({ error: "Gagal menambah pengguna." }, { status: 500 });
  }
}
