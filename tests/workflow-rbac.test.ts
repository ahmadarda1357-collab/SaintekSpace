import { describe, expect, it } from "vitest";
import { validateStatusTransition } from "@/lib/workflow";
import {
  canAccessRoute,
  canApproveOrManageReturn,
  canManageMasterData,
  canSubmitTransaction,
  canViewAllTransactions,
  canViewReports,
} from "@/lib/rbac";
import {
  registerSchema,
  transaksiBaseSchema,
  validateNotInPast,
  validateUploadFileMeta,
} from "@/lib/validations";

describe("Workflow Transisi Status Transaksi", () => {
  it("mengizinkan Menunggu -> Disetujui", () => {
    const res = validateStatusTransition({
      currentStatus: "Menunggu",
      nextStatus: "Disetujui",
      jenis: "booking",
    });
    expect(res.valid).toBe(true);
  });

  it("mewajibkan catatan_admin saat Menunggu -> Ditolak", () => {
    const failRes = validateStatusTransition({
      currentStatus: "Menunggu",
      nextStatus: "Ditolak",
      jenis: "peminjaman",
      catatanAdmin: "",
    });
    expect(failRes.valid).toBe(false);

    const passRes = validateStatusTransition({
      currentStatus: "Menunggu",
      nextStatus: "Ditolak",
      jenis: "peminjaman",
      catatanAdmin: "Surat belum bertanda tangan",
    });
    expect(passRes.valid).toBe(true);
  });

  it("mewajibkan pencatatan pengembalian untuk menyelesaikan peminjaman barang", () => {
    const directComplete = validateStatusTransition({
      currentStatus: "Disetujui",
      nextStatus: "Selesai",
      jenis: "peminjaman",
      viaPengembalian: false,
    });
    expect(directComplete.valid).toBe(false);

    const returnComplete = validateStatusTransition({
      currentStatus: "Disetujui",
      nextStatus: "Selesai",
      jenis: "peminjaman",
      viaPengembalian: true,
    });
    expect(returnComplete.valid).toBe(true);
  });

  it("mengizinkan penyelesaian langsung pada booking ruangan Disetujui", () => {
    const res = validateStatusTransition({
      currentStatus: "Disetujui",
      nextStatus: "Selesai",
      jenis: "booking",
      viaPengembalian: false,
    });
    expect(res.valid).toBe(true);
  });

  it("menolak perubahan status jika transaksi sudah Ditolak atau Selesai", () => {
    expect(
      validateStatusTransition({
        currentStatus: "Ditolak",
        nextStatus: "Disetujui",
        jenis: "booking",
      }).valid
    ).toBe(false);
    expect(
      validateStatusTransition({
        currentStatus: "Selesai",
        nextStatus: "Disetujui",
        jenis: "peminjaman",
      }).valid
    ).toBe(false);
  });
});

describe("Validasi Hak Akses (RBAC)", () => {
  it("mengatur akses halaman dan aksi untuk role peminjam", () => {
    expect(canAccessRoute("/dashboard", "peminjam")).toBe(true);
    expect(canAccessRoute("/ajukan", "peminjam")).toBe(true);
    expect(canAccessRoute("/kalender", "peminjam")).toBe(true);
    expect(canAccessRoute("/riwayat", "peminjam")).toBe(true);
    expect(canAccessRoute("/admin", "peminjam")).toBe(false);
    expect(canAccessRoute("/laporan", "peminjam")).toBe(false);

    expect(canSubmitTransaction("peminjam")).toBe(true);
    expect(canApproveOrManageReturn("peminjam")).toBe(false);
    expect(canManageMasterData("peminjam")).toBe(false);
    expect(canViewReports("peminjam")).toBe(false);
    expect(canViewAllTransactions("peminjam")).toBe(false);
  });

  it("mengatur akses penuh administrasi dan laporan untuk role admin_sarana", () => {
    expect(canAccessRoute("/admin", "admin_sarana")).toBe(true);
    expect(canAccessRoute("/laporan", "admin_sarana")).toBe(true);
    expect(canAccessRoute("/kalender", "admin_sarana")).toBe(true);
    expect(canAccessRoute("/profil", "admin_sarana")).toBe(true);
    expect(canAccessRoute("/ajukan", "admin_sarana")).toBe(false);
    expect(canSubmitTransaction("admin_sarana")).toBe(false);
    expect(canApproveOrManageReturn("admin_sarana")).toBe(true);
    expect(canManageMasterData("admin_sarana")).toBe(true);
    expect(canViewReports("admin_sarana")).toBe(true);
    expect(canViewAllTransactions("admin_sarana")).toBe(true);
  });

  it("menolak role lama pimpinan yang sudah dihapus", () => {
    expect(canAccessRoute("/laporan", "pimpinan")).toBe(false);
    expect(canAccessRoute("/admin", "pimpinan")).toBe(false);
    expect(canSubmitTransaction("pimpinan")).toBe(false);
    expect(canApproveOrManageReturn("pimpinan")).toBe(false);
    expect(canViewReports("pimpinan")).toBe(false);
    expect(canViewAllTransactions("pimpinan")).toBe(false);
  });
});

describe("Validasi Input Zod & Upload File", () => {
  it("menolak waktu selesai <= waktu mulai dan pengajuan di masa lalu", () => {
    const invalidOrder = transaksiBaseSchema.safeParse({
      id_aset: 1,
      tgl_mulai: "2026-12-10",
      jam_mulai: "14:00",
      tgl_selesai: "2026-12-10",
      jam_selesai: "12:00",
      jumlah: 1,
      keperluan: "Rapat Organisasi",
      lampiran: "/uploads/surat.pdf",
    });
    expect(invalidOrder.success).toBe(false);

    const pastCheck = validateNotInPast("2026-12-01", "08:00", "2026-12-02T15:00");
    expect(pastCheck.valid).toBe(false);

    const futureCheck = validateNotInPast("2026-12-05", "08:00", "2026-12-02T15:00");
    expect(futureCheck.valid).toBe(true);
  });

  it("memvalidasi ekstensi dan batas maksimal ukuran file 5 MB", () => {
    expect(validateUploadFileMeta("surat.pdf", 1024 * 1024).valid).toBe(true);
    expect(validateUploadFileMeta("surat.docx", 500000).valid).toBe(true);
    expect(validateUploadFileMeta("foto.png", 500000).valid).toBe(true);
    expect(validateUploadFileMeta("script.exe", 500000).valid).toBe(false);
    expect(validateUploadFileMeta("besar.pdf", 6 * 1024 * 1024).valid).toBe(false);
  });

  it("mewajibkan domain email @walisongo.ac.id atau @student.walisongo.ac.id pada registerSchema", () => {
    const basePayload = {
      nama: "Mahasiswa Saintek",
      password: "password123",
      program_studi: "Teknologi Informasi",
      no_hp: "081234567890",
    };

    expect(
      registerSchema.safeParse({
        ...basePayload,
        email: "25080960005@student.walisongo.ac.id",
      }).success
    ).toBe(true);

    expect(
      registerSchema.safeParse({
        ...basePayload,
        email: "ormawa@walisongo.ac.id",
      }).success
    ).toBe(true);

    expect(
      registerSchema.safeParse({
        ...basePayload,
        email: "mahasiswa@gmail.com",
      }).success
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        ...basePayload,
        email: "fake@walisongo.ac.id.evil.com",
      }).success
    ).toBe(false);
  });
});
