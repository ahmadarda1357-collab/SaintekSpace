import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { canSubmitTransaction, canViewAllTransactions } from "@/lib/rbac";
import { transaksiBaseSchema, validateNotInPast } from "@/lib/validations";
import { checkItemAvailabilityDB, checkRoomConflictDB } from "@/lib/scheduling";
import { autoCompletePastRoomBookings } from "@/lib/workflow";
import { getJakartaNow } from "@/lib/utils";
import { revalidateAppRoutes } from "@/lib/revalidate";

export async function GET(request: Request) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    await autoCompletePastRoomBookings(prisma);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const jenis = searchParams.get("jenis");
    const idGedung = searchParams.get("gedung");

    const viewAll = canViewAllTransactions(session.role);

    const transaksi = await prisma.transaksi.findMany({
      where: {
        ...(!viewAll ? { id_user: session.id_user } : {}),
        ...(status ? { status: status as "Menunggu" | "Disetujui" | "Ditolak" | "Selesai" } : {}),
        ...(jenis ? { jenis: jenis as "booking" | "peminjaman" } : {}),
        ...(idGedung ? { aset: { id_gedung: Number(idGedung) } } : {}),
      },
      include: {
        user: {
          select: {
            id_user: true,
            nama: true,
            email: true,
            role: true,
            program_studi: true,
            no_hp: true,
          },
        },
        aset: {
          include: {
            gedung: true,
            kategori: true,
          },
        },
        pengembalian: true,
      },
      orderBy: { id_transaksi: "desc" },
    });

    return NextResponse.json({ transaksi });
  } catch (error) {
    console.error("GET /api/transaksi error:", error);
    return NextResponse.json({ error: "Gagal memuat daftar transaksi." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  if (!canSubmitTransaction(session.role)) {
    return NextResponse.json(
      { error: "Hanya akun peminjam yang dapat mengajukan peminjaman baru." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = transaksiBaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Data pengajuan tidak valid." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const now = getJakartaNow();
    const timeCheck = validateNotInPast(data.tgl_mulai, data.jam_mulai, now.dateTimeStr);
    if (!timeCheck.valid) {
      return NextResponse.json({ error: timeCheck.message }, { status: 400 });
    }

    const aset = await prisma.aset.findUnique({
      where: { id_aset: data.id_aset },
      include: { kategori: true },
    });

    if (!aset) {
      return NextResponse.json({ error: "Aset tidak ditemukan." }, { status: 404 });
    }

    const isRuangan = aset.kategori.nama_kategori.toLowerCase() === "ruangan";
    const jenis = isRuangan ? "booking" : "peminjaman";
    const jumlahFinal = isRuangan ? 1 : data.jumlah;

    if (isRuangan) {
      const conflict = await checkRoomConflictDB(prisma, {
        id_aset: aset.id_aset,
        asetKondisi: aset.kondisi,
        asetStatus: aset.status,
        tgl_mulai: data.tgl_mulai,
        jam_mulai: data.jam_mulai,
        tgl_selesai: data.tgl_selesai,
        jam_selesai: data.jam_selesai,
      });

      if (conflict.hasConflict) {
        return NextResponse.json(
          {
            error: conflict.message,
            detail: conflict.detail,
            conflictType: conflict.conflictType,
          },
          { status: 409 }
        );
      }
    } else {
      const stockCheck = await checkItemAvailabilityDB(prisma, {
        id_aset: aset.id_aset,
        kapasitas_jumlah: aset.kapasitas_jumlah,
        asetKondisi: aset.kondisi,
        asetStatus: aset.status,
        jumlahDiminta: jumlahFinal,
        tgl_mulai: data.tgl_mulai,
        jam_mulai: data.jam_mulai,
        tgl_selesai: data.tgl_selesai,
        jam_selesai: data.jam_selesai,
      });

      if (!stockCheck.available) {
        return NextResponse.json(
          {
            error: stockCheck.message,
            sisaStok: stockCheck.sisaStok,
            kapasitasTotal: stockCheck.kapasitasTotal,
          },
          { status: 409 }
        );
      }
    }

    const created = await prisma.transaksi.create({
      data: {
        id_user: session.id_user,
        id_aset: aset.id_aset,
        jenis,
        tgl_mulai: data.tgl_mulai,
        jam_mulai: data.jam_mulai,
        tgl_selesai: data.tgl_selesai,
        jam_selesai: data.jam_selesai,
        jumlah: jumlahFinal,
        keperluan: data.keperluan,
        lampiran: data.lampiran,
        status: "Menunggu",
      },
      include: {
        aset: { include: { gedung: true, kategori: true } },
      },
    });

    revalidateAppRoutes();
    return NextResponse.json(
      {
        message: "Pengajuan berhasil dikirim dan berstatus Menunggu persetujuan Admin Sarana.",
        transaksi: created,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/transaksi error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan pengajuan." },
      { status: 500 }
    );
  }
}
