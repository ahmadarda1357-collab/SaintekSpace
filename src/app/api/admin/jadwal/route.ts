import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { jadwalKuliahSchema } from "@/lib/validations";
import { revalidateAppRoutes } from "@/lib/revalidate";

export async function GET() {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  const jadwal = await prisma.jadwalKuliah.findMany({
    include: {
      aset: {
        include: { gedung: true, kategori: true },
      },
    },
    orderBy: [{ id_aset: "asc" }, { hari: "asc" }, { jam_mulai: "asc" }],
  });
  return NextResponse.json({ jadwal });
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAuth(["admin_sarana"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = jadwalKuliahSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data jadwal kuliah tidak valid." },
        { status: 400 }
      );
    }

    const aset = await prisma.aset.findUnique({
      where: { id_aset: parsed.data.id_aset },
      include: { kategori: true },
    });
    if (!aset || aset.kategori.nama_kategori.toLowerCase() !== "ruangan") {
      return NextResponse.json(
        { error: "Jadwal kuliah hanya dapat ditambahkan untuk aset kategori Ruangan." },
        { status: 400 }
      );
    }

    const created = await prisma.jadwalKuliah.create({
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
    return NextResponse.json({ jadwal: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/jadwal error:", error);
    return NextResponse.json({ error: "Gagal menambah jadwal kuliah." }, { status: 500 });
  }
}
