import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { kategoriSchema } from "@/lib/validations";

export async function GET() {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  const kategori = await prisma.kategori.findMany({
    include: { _count: { select: { aset: true } } },
    orderBy: { id_kategori: "asc" },
  });
  return NextResponse.json({ kategori });
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = kategoriSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data kategori tidak valid." },
        { status: 400 }
      );
    }

    const created = await prisma.kategori.create({ data: parsed.data });
    return NextResponse.json({ kategori: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/kategori error:", error);
    return NextResponse.json({ error: "Gagal menambah kategori." }, { status: 500 });
  }
}
