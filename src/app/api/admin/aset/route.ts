import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { asetSchema } from "@/lib/validations";
import { revalidateAppRoutes } from "@/lib/revalidate";

export async function GET() {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  const aset = await prisma.aset.findMany({
    include: { gedung: true, kategori: true },
    orderBy: [{ id_kategori: "asc" }, { nama_aset: "asc" }],
  });
  return NextResponse.json({ aset });
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = asetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data aset tidak valid." },
        { status: 400 }
      );
    }

    const created = await prisma.aset.create({
      data: {
        ...parsed.data,
        gambar: parsed.data.gambar || null,
      },
      include: { gedung: true, kategori: true },
    });
    revalidateAppRoutes();
    return NextResponse.json({ aset: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/aset error:", error);
    return NextResponse.json({ error: "Gagal menambah aset." }, { status: 500 });
  }
}
