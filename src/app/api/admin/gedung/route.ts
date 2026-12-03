import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { gedungSchema } from "@/lib/validations";
import { revalidateAppRoutes } from "@/lib/revalidate";

export async function GET() {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  const gedung = await prisma.gedung.findMany({
    include: { _count: { select: { aset: true } } },
    orderBy: { id_gedung: "asc" },
  });
  return NextResponse.json({ gedung });
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = gedungSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data gedung tidak valid." },
        { status: 400 }
      );
    }

    const created = await prisma.gedung.create({ data: parsed.data });
    revalidateAppRoutes();
    return NextResponse.json({ gedung: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/gedung error:", error);
    return NextResponse.json({ error: "Gagal menambah gedung." }, { status: 500 });
  }
}
