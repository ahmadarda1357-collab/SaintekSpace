import type { PrismaClient } from "@prisma/client";
import { getJakartaNow } from "./utils";

export type TransaksiStatus = "Menunggu" | "Disetujui" | "Ditolak" | "Selesai";
export type TransaksiJenis = "booking" | "peminjaman";

export interface TransitionValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validasi aturan transisi status transaksi:
 * - Menunggu -> Disetujui | Ditolak (wajib catatan_admin jika Ditolak)
 * - Disetujui -> Selesai (untuk booking ruangan secara langsung/otomatis; untuk peminjaman barang wajib melalui pencatatan pengembalian)
 */
export function validateStatusTransition(params: {
  currentStatus: TransaksiStatus;
  nextStatus: TransaksiStatus;
  jenis: TransaksiJenis;
  catatanAdmin?: string | null;
  viaPengembalian?: boolean;
}): TransitionValidationResult {
  const { currentStatus, nextStatus, jenis, catatanAdmin, viaPengembalian } = params;

  if (currentStatus === "Ditolak" || currentStatus === "Selesai") {
    return {
      valid: false,
      error: `Transaksi yang sudah berstatus ${currentStatus} tidak dapat diubah kembali.`,
    };
  }

  if (currentStatus === "Menunggu") {
    if (nextStatus === "Disetujui") {
      return { valid: true };
    }
    if (nextStatus === "Ditolak") {
      if (!catatanAdmin || catatanAdmin.trim().length < 3) {
        return {
          valid: false,
          error: "Penolakan pengajuan wajib menyertakan alasan pada catatan admin.",
        };
      }
      return { valid: true };
    }
    return {
      valid: false,
      error: "Pengajuan berstatus Menunggu hanya dapat diubah menjadi Disetujui atau Ditolak.",
    };
  }

  if (currentStatus === "Disetujui") {
    if (nextStatus !== "Selesai") {
      return {
        valid: false,
        error: "Transaksi berstatus Disetujui hanya dapat diselesaikan menjadi Selesai.",
      };
    }
    if (jenis === "peminjaman" && !viaPengembalian) {
      return {
        valid: false,
        error:
          "Peminjaman barang hanya dapat berubah menjadi Selesai melalui formulir Pencatatan Pengembalian.",
      };
    }
    return { valid: true };
  }

  return { valid: false, error: "Transisi status tidak valid." };
}

/**
 * Mengubah status booking ruangan yang Disetujui menjadi Selesai secara otomatis
 * apabila waktu selesai (tgl_selesai + jam_selesai) sudah terlewati.
 */
export async function autoCompletePastRoomBookings(
  prisma: PrismaClient,
  referenceDate: Date = new Date()
): Promise<number> {
  const { dateStr, timeStr } = getJakartaNow(referenceDate);

  const activeBookings = await prisma.transaksi.findMany({
    where: {
      jenis: "booking",
      status: "Disetujui",
      tgl_selesai: { lte: dateStr },
    },
    select: {
      id_transaksi: true,
      tgl_selesai: true,
      jam_selesai: true,
    },
  });

  const expiredIds = activeBookings
    .filter((b) => {
      if (b.tgl_selesai < dateStr) return true;
      return b.tgl_selesai === dateStr && b.jam_selesai <= timeStr;
    })
    .map((b) => b.id_transaksi);

  if (expiredIds.length === 0) return 0;

  const updated = await prisma.transaksi.updateMany({
    where: { id_transaksi: { in: expiredIds } },
    data: { status: "Selesai" },
  });

  return updated.count;
}
