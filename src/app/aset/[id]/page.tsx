import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getJakartaNow } from "@/lib/utils";
import { AsetDetailClient } from "@/components/AsetDetailClient";

export const dynamic = "force-dynamic";

export default async function AsetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const idAset = Number(id);
  if (!Number.isInteger(idAset) || idAset <= 0) {
    notFound();
  }

  const aset = await prisma.aset.findUnique({
    where: { id_aset: idAset },
    include: {
      gedung: true,
      kategori: true,
      jadwal_kuliah: {
        orderBy: [{ hari: "asc" }, { jam_mulai: "asc" }],
      },
    },
  });

  if (!aset) {
    notFound();
  }

  const defaultDate = getJakartaNow().dateStr;

  return <AsetDetailClient aset={aset} defaultDate={defaultDate} />;
}
