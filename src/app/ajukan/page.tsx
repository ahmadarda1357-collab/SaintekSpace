import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getJakartaNow } from "@/lib/utils";
import { AjukanFormClient } from "@/components/AjukanFormClient";

export const dynamic = "force-dynamic";

export default async function AjukanPage({
  searchParams,
}: {
  searchParams: Promise<{
    aset?: string;
    jenis?: string;
    tgl?: string;
    jam_mulai?: string;
    jam_selesai?: string;
  }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/ajukan");
  if (user.role === "admin_sarana") redirect("/admin");

  const resolvedParams = await searchParams;
  const asets = await prisma.aset.findMany({
    where: {
      kondisi: { not: "Rusak" },
      status: { not: "Tidak Tersedia" },
    },
    include: {
      gedung: true,
      kategori: true,
    },
    orderBy: [{ id_kategori: "asc" }, { nama_aset: "asc" }],
  });

  const defaultDate = getJakartaNow().dateStr;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.55px] text-[#444653]">
          Pengajuan Fasilitas FST /{" "}
          <span className="text-[#00288E]">Formulir Baru</span>
        </p>
        <h1 className="font-manrope mt-1 text-[26px] font-bold leading-[34px] tracking-[-0.6px] text-[#131B2E]">
          Ajukan Booking Ruangan / Peminjaman Barang
        </h1>
        <p className="mt-1 text-sm text-[#444653]">
          Sistem otomatis mendeteksi bentrok jadwal kuliah dan sisa stok barang
          secara real-time.
        </p>
      </div>

      <AjukanFormClient
        asets={asets}
        defaultDate={defaultDate}
        initialAsetId={resolvedParams.aset ? Number(resolvedParams.aset) : undefined}
        initialJenis={resolvedParams.jenis}
        initialTgl={resolvedParams.tgl}
        initialJamMulai={resolvedParams.jam_mulai}
        initialJamSelesai={resolvedParams.jam_selesai}
      />
    </div>
  );
}
