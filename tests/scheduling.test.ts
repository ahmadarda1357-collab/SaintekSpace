import { describe, expect, it } from "vitest";
import {
  computeRoomSlots,
  evaluateItemAvailability,
  evaluateRoomConflicts,
  isTimeOverlap,
} from "@/lib/scheduling";
import { getIndonesianDayName } from "@/lib/utils";

describe("Logika Penjadwalan & Cek Bentrok Ruangan", () => {
  it("mendeteksi nama hari Indonesia dengan akurat", () => {
    // 2026-12-07 adalah hari Senin
    expect(getIndonesianDayName("2026-12-07")).toBe("Senin");
    expect(getIndonesianDayName("2026-12-08")).toBe("Selasa");
    expect(getIndonesianDayName("2026-12-12")).toBe("Sabtu");
    expect(getIndonesianDayName("2026-12-13")).toBe("Minggu");
  });

  it("mengevaluasi irisan waktu startA < endB && endA > startB dengan tepat", () => {
    expect(isTimeOverlap("08:00", "10:00", "09:00", "11:00")).toBe(true);
    expect(isTimeOverlap("08:00", "10:00", "10:00", "12:00")).toBe(false);
    expect(isTimeOverlap("10:00", "12:00", "08:00", "10:00")).toBe(false);
  });

  it("menolak booking ruangan yang bentrok dengan jadwal_kuliah di hari yang sama", () => {
    const result = evaluateRoomConflicts({
      asetKondisi: "Baik",
      asetStatus: "Tersedia",
      tgl_mulai: "2026-12-07", // Senin
      jam_mulai: "09:00",
      tgl_selesai: "2026-12-07",
      jam_selesai: "11:00",
      jadwals: [
        {
          hari: "Senin",
          jam_mulai: "07:30",
          jam_selesai: "10:00",
          mata_kuliah: "Sistem Informasi Manajemen",
        },
      ],
      existingTransaksi: [],
    });

    expect(result.hasConflict).toBe(true);
    expect(result.conflictType).toBe("jadwal_kuliah");
    expect(result.message).toContain("Sistem Informasi Manajemen");
  });

  it("menolak booking ruangan yang bentrok dengan transaksi Menunggu atau Disetujui", () => {
    const result = evaluateRoomConflicts({
      asetKondisi: "Baik",
      asetStatus: "Tersedia",
      tgl_mulai: "2026-12-08", // Selasa
      jam_mulai: "13:00",
      tgl_selesai: "2026-12-08",
      jam_selesai: "15:00",
      jadwals: [],
      existingTransaksi: [
        {
          tgl_mulai: "2026-12-08",
          jam_mulai: "14:00",
          tgl_selesai: "2026-12-08",
          jam_selesai: "16:00",
          jumlah: 1,
          status: "Menunggu",
          keperluan: "Rapat HMJ TI",
        },
      ],
    });

    expect(result.hasConflict).toBe(true);
    expect(result.conflictType).toBe("transaksi");
    expect(result.message).toContain("Menunggu");
  });

  it("mengizinkan booking ruangan jika transaksi bentrok sudah Ditolak atau Selesai", () => {
    const result = evaluateRoomConflicts({
      asetKondisi: "Baik",
      asetStatus: "Tersedia",
      tgl_mulai: "2026-12-08",
      jam_mulai: "13:00",
      tgl_selesai: "2026-12-08",
      jam_selesai: "15:00",
      jadwals: [
        {
          hari: "Senin",
          jam_mulai: "13:00",
          jam_selesai: "15:00",
          mata_kuliah: "Mata Kuliah Hari Senin",
        },
      ],
      existingTransaksi: [
        {
          tgl_mulai: "2026-12-08",
          jam_mulai: "13:00",
          tgl_selesai: "2026-12-08",
          jam_selesai: "15:00",
          jumlah: 1,
          status: "Ditolak",
          keperluan: "Pengajuan Ditolak",
        },
      ],
    });

    expect(result.hasConflict).toBe(false);
  });

  it("menghasilkan slot kosong dan terisi (07:00-21:00) pada computeRoomSlots", () => {
    const slots = computeRoomSlots({
      date: "2026-12-07", // Senin
      jadwals: [
        {
          hari: "Senin",
          jam_mulai: "08:00",
          jam_selesai: "10:00",
          mata_kuliah: "Basis Data",
        },
      ],
      transaksi: [
        {
          tgl_mulai: "2026-12-07",
          jam_mulai: "13:00",
          tgl_selesai: "2026-12-07",
          jam_selesai: "14:00",
          jumlah: 1,
          status: "Disetujui",
          keperluan: "Seminar TI",
        },
      ],
    });

    expect(slots).toHaveLength(14);
    expect(slots.find((s) => s.jam_mulai === "07:00")?.status).toBe("Kosong");
    expect(slots.find((s) => s.jam_mulai === "08:00")?.status).toBe("Kuliah");
    expect(slots.find((s) => s.jam_mulai === "09:00")?.status).toBe("Kuliah");
    expect(slots.find((s) => s.jam_mulai === "13:00")?.status).toBe("Disetujui");
    expect(slots.find((s) => s.jam_mulai === "14:00")?.status).toBe("Kosong");
  });
});

describe("Logika Validasi Stok Barang", () => {
  it("menghitung sisa stok pada rentang waktu yang beririsan dan menolak jika melebihi stok", () => {
    const existing = [
      {
        tgl_mulai: "2026-12-10",
        jam_mulai: "08:00",
        tgl_selesai: "2026-12-10",
        jam_selesai: "16:00",
        jumlah: 2,
        status: "Disetujui",
      },
      {
        tgl_mulai: "2026-12-10",
        jam_mulai: "10:00",
        tgl_selesai: "2026-12-10",
        jam_selesai: "14:00",
        jumlah: 1,
        status: "Menunggu",
      },
      {
        tgl_mulai: "2026-12-10",
        jam_mulai: "08:00",
        tgl_selesai: "2026-12-10",
        jam_selesai: "16:00",
        jumlah: 2,
        status: "Ditolak",
      },
    ];

    // Total stok = 4, terpinjam aktif = 2 + 1 = 3, sisa = 1
    const failRes = evaluateItemAvailability({
      kapasitas_jumlah: 4,
      kondisi: "Baik",
      status: "Tersedia",
      jumlahDiminta: 2,
      tgl_mulai: "2026-12-10",
      jam_mulai: "11:00",
      tgl_selesai: "2026-12-10",
      jam_selesai: "13:00",
      existingTransaksi: existing,
    });
    expect(failRes.available).toBe(false);
    expect(failRes.sisaStok).toBe(1);

    const passRes = evaluateItemAvailability({
      kapasitas_jumlah: 4,
      kondisi: "Baik",
      status: "Tersedia",
      jumlahDiminta: 1,
      tgl_mulai: "2026-12-10",
      jam_mulai: "11:00",
      tgl_selesai: "2026-12-10",
      jam_selesai: "13:00",
      existingTransaksi: existing,
    });
    expect(passRes.available).toBe(true);
    expect(passRes.sisaStok).toBe(1);
  });

  it("menolak peminjaman jika barang berstatus Tidak Tersedia atau Rusak", () => {
    const res = evaluateItemAvailability({
      kapasitas_jumlah: 5,
      kondisi: "Rusak",
      status: "Tersedia",
      jumlahDiminta: 1,
      tgl_mulai: "2026-12-10",
      jam_mulai: "09:00",
      tgl_selesai: "2026-12-10",
      jam_selesai: "11:00",
      existingTransaksi: [],
    });
    expect(res.available).toBe(false);
    expect(res.sisaStok).toBe(0);
  });
});
