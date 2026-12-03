import { getIndonesianDayName } from "./utils";
import type { PrismaClient } from "@prisma/client";

export interface JadwalKuliahItem {
  id_jadwal?: number;
  hari: string;
  jam_mulai: string;
  jam_selesai: string;
  mata_kuliah?: string | null;
}

export interface TransaksiScheduleItem {
  id_transaksi?: number;
  tgl_mulai: string;
  jam_mulai: string;
  tgl_selesai: string;
  jam_selesai: string;
  jumlah: number;
  status: string;
  keperluan?: string;
  user_nama?: string;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  message?: string;
  conflictType?: "jadwal_kuliah" | "transaksi" | "aset_tidak_tersedia";
  detail?: {
    source: string;
    hari?: string;
    rentang: string;
  };
}

export interface ItemAvailabilityResult {
  available: boolean;
  kapasitasTotal: number;
  totalTerpinjam: number;
  sisaStok: number;
  message?: string;
}

export interface RoomSlotItem {
  jam_mulai: string;
  jam_selesai: string;
  status: "Kosong" | "Kuliah" | "Menunggu" | "Disetujui";
  keterangan: string;
}

export function combineDateTime(tgl: string, jam: string): string {
  return `${tgl}T${jam}`;
}

/**
 * Mengecek irisan dua rentang waktu: startA < endB && endA > startB.
 */
export function isTimeOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA < endB && endA > startB;
}

/**
 * Menghasilkan daftar tanggal YYYY-MM-DD dari tglMulai s.d. tglSelesai secara inklusif.
 */
export function getDatesBetween(tglMulai: string, tglSelesai: string): string[] {
  const result: string[] = [];
  const [y1, m1, d1] = tglMulai.split("-").map(Number);
  const [y2, m2, d2] = tglSelesai.split("-").map(Number);
  const current = new Date(y1, m1 - 1, d1);
  const end = new Date(y2, m2 - 1, d2);

  let guard = 0;
  while (current <= end && guard < 60) {
    const y = current.getFullYear();
    const m = String(current.getMonth() + 1).padStart(2, "0");
    const d = String(current.getDate()).padStart(2, "0");
    result.push(`${y}-${m}-${d}`);
    current.setDate(current.getDate() + 1);
    guard += 1;
  }
  return result;
}

/**
 * Mengevaluasi bentrok booking ruangan terhadap jadwal_kuliah dan transaksi aktif (Menunggu/Disetujui).
 */
export function evaluateRoomConflicts(params: {
  asetKondisi?: string;
  asetStatus?: string;
  tgl_mulai: string;
  jam_mulai: string;
  tgl_selesai: string;
  jam_selesai: string;
  jadwals: JadwalKuliahItem[];
  existingTransaksi: TransaksiScheduleItem[];
}): ConflictCheckResult {
  if (params.asetKondisi === "Rusak" || params.asetStatus === "Tidak Tersedia") {
    return {
      hasConflict: true,
      conflictType: "aset_tidak_tersedia",
      message: "Ruangan sedang tidak tersedia atau dalam kondisi rusak/perawatan.",
    };
  }

  const dates = getDatesBetween(params.tgl_mulai, params.tgl_selesai);

  // 1. Cek bentrok terhadap jadwal kuliah rutin untuk setiap tanggal pada rentang booking
  for (const dateStr of dates) {
    const dayStart = dateStr === params.tgl_mulai ? params.jam_mulai : "00:00";
    const dayEnd = dateStr === params.tgl_selesai ? params.jam_selesai : "23:59";
    if (dayEnd <= dayStart) continue;

    const hari = getIndonesianDayName(dateStr);
    for (const jadwal of params.jadwals) {
      if (jadwal.hari.toLowerCase() !== hari.toLowerCase()) continue;
      if (isTimeOverlap(dayStart, dayEnd, jadwal.jam_mulai, jadwal.jam_selesai)) {
        const namaMatkul = jadwal.mata_kuliah || "Perkuliahan Rutin";
        return {
          hasConflict: true,
          conflictType: "jadwal_kuliah",
          message: `Bentrok dengan jadwal kuliah "${namaMatkul}" pada hari ${jadwal.hari} (${dateStr}) pukul ${jadwal.jam_mulai}–${jadwal.jam_selesai}.`,
          detail: {
            source: namaMatkul,
            hari: jadwal.hari,
            rentang: `${dateStr} ${jadwal.jam_mulai}–${jadwal.jam_selesai}`,
          },
        };
      }
    }
  }

  // 2. Cek bentrok terhadap transaksi booking lain dengan status Menunggu atau Disetujui
  const reqStart = combineDateTime(params.tgl_mulai, params.jam_mulai);
  const reqEnd = combineDateTime(params.tgl_selesai, params.jam_selesai);

  for (const tx of params.existingTransaksi) {
    if (tx.status !== "Menunggu" && tx.status !== "Disetujui") continue;
    const txStart = combineDateTime(tx.tgl_mulai, tx.jam_mulai);
    const txEnd = combineDateTime(tx.tgl_selesai, tx.jam_selesai);

    if (isTimeOverlap(reqStart, reqEnd, txStart, txEnd)) {
      return {
        hasConflict: true,
        conflictType: "transaksi",
        message: `Bentrok dengan booking ruangan berstatus ${tx.status} pada ${tx.tgl_mulai} ${tx.jam_mulai} s.d. ${tx.tgl_selesai} ${tx.jam_selesai}${tx.keperluan ? ` (${tx.keperluan})` : ""}.`,
        detail: {
          source: tx.keperluan || `Booking (${tx.status})`,
          rentang: `${tx.tgl_mulai} ${tx.jam_mulai}–${tx.tgl_selesai} ${tx.jam_selesai}`,
        },
      };
    }
  }

  return { hasConflict: false };
}

/**
 * Mengevaluasi ketersediaan stok barang pada rentang waktu yang diminta.
 */
export function evaluateItemAvailability(params: {
  kapasitas_jumlah: number;
  kondisi?: string;
  status?: string;
  jumlahDiminta: number;
  tgl_mulai: string;
  jam_mulai: string;
  tgl_selesai: string;
  jam_selesai: string;
  existingTransaksi: TransaksiScheduleItem[];
}): ItemAvailabilityResult {
  if (params.kondisi === "Rusak" || params.status === "Tidak Tersedia") {
    return {
      available: false,
      kapasitasTotal: params.kapasitas_jumlah,
      totalTerpinjam: params.kapasitas_jumlah,
      sisaStok: 0,
      message: "Barang sedang rusak atau berstatus Tidak Tersedia sehingga tidak dapat dipinjam.",
    };
  }

  const reqStart = combineDateTime(params.tgl_mulai, params.jam_mulai);
  const reqEnd = combineDateTime(params.tgl_selesai, params.jam_selesai);

  let totalTerpinjam = 0;
  for (const tx of params.existingTransaksi) {
    if (tx.status !== "Menunggu" && tx.status !== "Disetujui") continue;
    const txStart = combineDateTime(tx.tgl_mulai, tx.jam_mulai);
    const txEnd = combineDateTime(tx.tgl_selesai, tx.jam_selesai);
    if (isTimeOverlap(reqStart, reqEnd, txStart, txEnd)) {
      totalTerpinjam += tx.jumlah;
    }
  }

  const sisaStok = Math.max(0, params.kapasitas_jumlah - totalTerpinjam);
  if (params.jumlahDiminta > sisaStok) {
    return {
      available: false,
      kapasitasTotal: params.kapasitas_jumlah,
      totalTerpinjam,
      sisaStok,
      message: `Stok barang tidak mencukupi pada waktu tersebut. Diminta ${params.jumlahDiminta} unit, sisa stok tersedia ${sisaStok} dari total ${params.kapasitas_jumlah} unit.`,
    };
  }

  return {
    available: true,
    kapasitasTotal: params.kapasitas_jumlah,
    totalTerpinjam,
    sisaStok,
  };
}

/**
 * Menghitung daftar slot operasional kampus (07:00–21:00) untuk suatu ruangan pada tanggal tertentu.
 */
export function computeRoomSlots(params: {
  date: string;
  jadwals: JadwalKuliahItem[];
  transaksi: TransaksiScheduleItem[];
}): RoomSlotItem[] {
  const hari = getIndonesianDayName(params.date);
  const slots: RoomSlotItem[] = [];

  for (let hour = 7; hour < 21; hour++) {
    const slotStart = `${String(hour).padStart(2, "0")}:00`;
    const slotEnd = `${String(hour + 1).padStart(2, "0")}:00`;
    const slotStartFull = combineDateTime(params.date, slotStart);
    const slotEndFull = combineDateTime(params.date, slotEnd);

    // Prioritas cek: Jadwal Kuliah -> Transaksi Disetujui -> Transaksi Menunggu -> Kosong
    const kuliahMatch = params.jadwals.find(
      (j) =>
        j.hari.toLowerCase() === hari.toLowerCase() &&
        isTimeOverlap(slotStart, slotEnd, j.jam_mulai, j.jam_selesai)
    );

    if (kuliahMatch) {
      slots.push({
        jam_mulai: slotStart,
        jam_selesai: slotEnd,
        status: "Kuliah",
        keterangan: kuliahMatch.mata_kuliah || "Jadwal Kuliah Rutin",
      });
      continue;
    }

    const approvedMatch = params.transaksi.find(
      (tx) =>
        tx.status === "Disetujui" &&
        isTimeOverlap(
          slotStartFull,
          slotEndFull,
          combineDateTime(tx.tgl_mulai, tx.jam_mulai),
          combineDateTime(tx.tgl_selesai, tx.jam_selesai)
        )
    );

    if (approvedMatch) {
      slots.push({
        jam_mulai: slotStart,
        jam_selesai: slotEnd,
        status: "Disetujui",
        keterangan: approvedMatch.keperluan || "Sudah Di-booking",
      });
      continue;
    }

    const pendingMatch = params.transaksi.find(
      (tx) =>
        tx.status === "Menunggu" &&
        isTimeOverlap(
          slotStartFull,
          slotEndFull,
          combineDateTime(tx.tgl_mulai, tx.jam_mulai),
          combineDateTime(tx.tgl_selesai, tx.jam_selesai)
        )
    );

    if (pendingMatch) {
      slots.push({
        jam_mulai: slotStart,
        jam_selesai: slotEnd,
        status: "Menunggu",
        keterangan: pendingMatch.keperluan || "Menunggu Persetujuan",
      });
      continue;
    }

    slots.push({
      jam_mulai: slotStart,
      jam_selesai: slotEnd,
      status: "Kosong",
      keterangan: "Tersedia untuk booking",
    });
  }

  return slots;
}

export async function checkRoomConflictDB(
  prisma: PrismaClient,
  params: {
    id_aset: number;
    asetKondisi: string;
    asetStatus: string;
    tgl_mulai: string;
    jam_mulai: string;
    tgl_selesai: string;
    jam_selesai: string;
    excludeTransaksiId?: number;
  }
): Promise<ConflictCheckResult> {
  const [jadwals, existingTransaksi] = await Promise.all([
    prisma.jadwalKuliah.findMany({
      where: { id_aset: params.id_aset },
    }),
    prisma.transaksi.findMany({
      where: {
        id_aset: params.id_aset,
        status: { in: ["Menunggu", "Disetujui"] },
        ...(params.excludeTransaksiId
          ? { id_transaksi: { not: params.excludeTransaksiId } }
          : {}),
      },
    }),
  ]);

  return evaluateRoomConflicts({
    asetKondisi: params.asetKondisi,
    asetStatus: params.asetStatus,
    tgl_mulai: params.tgl_mulai,
    jam_mulai: params.jam_mulai,
    tgl_selesai: params.tgl_selesai,
    jam_selesai: params.jam_selesai,
    jadwals,
    existingTransaksi,
  });
}

export async function checkItemAvailabilityDB(
  prisma: PrismaClient,
  params: {
    id_aset: number;
    kapasitas_jumlah: number;
    asetKondisi: string;
    asetStatus: string;
    jumlahDiminta: number;
    tgl_mulai: string;
    jam_mulai: string;
    tgl_selesai: string;
    jam_selesai: string;
    excludeTransaksiId?: number;
  }
): Promise<ItemAvailabilityResult> {
  const existingTransaksi = await prisma.transaksi.findMany({
    where: {
      id_aset: params.id_aset,
      status: { in: ["Menunggu", "Disetujui"] },
      ...(params.excludeTransaksiId
        ? { id_transaksi: { not: params.excludeTransaksiId } }
        : {}),
    },
  });

  return evaluateItemAvailability({
    kapasitas_jumlah: params.kapasitas_jumlah,
    kondisi: params.asetKondisi,
    status: params.asetStatus,
    jumlahDiminta: params.jumlahDiminta,
    tgl_mulai: params.tgl_mulai,
    jam_mulai: params.jam_mulai,
    tgl_selesai: params.tgl_selesai,
    jam_selesai: params.jam_selesai,
    existingTransaksi,
  });
}
