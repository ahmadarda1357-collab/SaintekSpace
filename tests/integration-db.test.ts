import { afterAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { checkItemAvailabilityDB, checkRoomConflictDB } from "@/lib/scheduling";
import { autoCompletePastRoomBookings } from "@/lib/workflow";

const prisma = new PrismaClient();
const createdTxIds: number[] = [];

describe("Integration Test Prisma & SQLite Database", () => {
  afterAll(async () => {
    if (createdTxIds.length > 0) {
      await prisma.pengembalian.deleteMany({
        where: { id_transaksi: { in: createdTxIds } },
      });
      await prisma.transaksi.deleteMany({
        where: { id_transaksi: { in: createdTxIds } },
      });
    }
    await prisma.$disconnect();
  });

  it("membaca seed data dan mendeteksi bentrok jadwal kuliah di Ruang Kelas K-201", async () => {
    const ruangK201 = await prisma.aset.findFirst({
      where: { nama_aset: "Ruang Kelas K-201" },
    });
    expect(ruangK201).not.toBeNull();

    // K-201 memiliki jadwal kuliah Senin 07:00-09:30 (2026-12-07 adalah Senin)
    const conflict = await checkRoomConflictDB(prisma, {
      id_aset: ruangK201!.id_aset,
      asetKondisi: ruangK201!.kondisi,
      asetStatus: ruangK201!.status,
      tgl_mulai: "2026-12-07",
      jam_mulai: "08:30",
      tgl_selesai: "2026-12-07",
      jam_selesai: "10:00",
    });

    expect(conflict.hasConflict).toBe(true);
    expect(conflict.conflictType).toBe("jadwal_kuliah");
  });

  it("memverifikasi alur auto-complete booking ruangan masa lalu dan pengembalian barang", async () => {
    const user = await prisma.user.findFirst({ where: { role: "peminjam" } });
    const room = await prisma.aset.findFirst({
      where: { nama_aset: "Ruang Rapat Dekanat" },
    });
    const item = await prisma.aset.findFirst({
      where: { nama_aset: "Proyektor Epson EB-X500" },
    });
    expect(user && room && item).toBeTruthy();

    const pastRoomTx = await prisma.transaksi.create({
      data: {
        id_user: user!.id_user,
        id_aset: room!.id_aset,
        jenis: "booking",
        tgl_mulai: "2026-12-01",
        jam_mulai: "08:00",
        tgl_selesai: "2026-12-01",
        jam_selesai: "10:00",
        jumlah: 1,
        keperluan: "Integration Test Auto Complete",
        lampiran: "/uploads/test.pdf",
        status: "Disetujui",
      },
    });
    createdTxIds.push(pastRoomTx.id_transaksi);

    const completedCount = await autoCompletePastRoomBookings(
      prisma,
      new Date("2026-12-02T12:00:00+07:00")
    );
    expect(completedCount).toBeGreaterThanOrEqual(1);

    const refreshedRoomTx = await prisma.transaksi.findUnique({
      where: { id_transaksi: pastRoomTx.id_transaksi },
    });
    expect(refreshedRoomTx?.status).toBe("Selesai");

    // Cek ketersediaan stok barang DB
    const stockCheck = await checkItemAvailabilityDB(prisma, {
      id_aset: item!.id_aset,
      kapasitas_jumlah: item!.kapasitas_jumlah,
      asetKondisi: item!.kondisi,
      asetStatus: item!.status,
      jumlahDiminta: 1,
      tgl_mulai: "2026-12-20",
      jam_mulai: "09:00",
      tgl_selesai: "2026-12-20",
      jam_selesai: "12:00",
    });
    expect(stockCheck.available).toBe(true);
    expect(stockCheck.sisaStok).toBe(item!.kapasitas_jumlah);
  });
});
