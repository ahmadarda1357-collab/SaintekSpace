import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, PlusCircle } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { autoCompletePastRoomBookings } from "@/lib/workflow";
import { canViewAllTransactions } from "@/lib/rbac";
import { RiwayatClient } from "@/components/RiwayatClient";

export const dynamic = "force-dynamic";

export default async function RiwayatPage({
  searchParams,
}: {
  searchParams: Promise<{ submitted?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/riwayat");

  await autoCompletePastRoomBookings(prisma);
  const resolvedParams = await searchParams;
  const viewAll = canViewAllTransactions(user.role);

  const items = await prisma.transaksi.findMany({
    where: viewAll ? undefined : { id_user: user.id_user },
    include: {
      user: { select: { nama: true, email: true, program_studi: true } },
      aset: { include: { gedung: true, kategori: true } },
      pengembalian: true,
    },
    orderBy: { id_transaksi: "desc" },
  });

  return (
    <div className="space-y-6">
      {resolvedParams.submitted === "1" && (
        <div className="flex flex-col gap-2 rounded-[8px] border border-[#006C49]/30 bg-[rgba(108,248,187,0.25)] p-4 text-sm text-[#00714D] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              Pengajuan berhasil dikirim! Status saat ini{" "}
              <strong>Menunggu</strong> verifikasi dari Admin Sarana FST.
            </span>
          </div>
          <Link
            href="/ajukan"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#00288E] hover:underline"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Ajukan Lagi
          </Link>
        </div>
      )}

      <RiwayatClient items={items} showUserColumn={viewAll} />
    </div>
  );
}
