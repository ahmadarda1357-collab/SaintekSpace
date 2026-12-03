import { z } from "zod";

export const ALLOWED_UPLOAD_EXTENSIONS = [".pdf", ".docx", ".jpg", ".jpeg", ".png"] as const;
export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export const WALISONGO_EMAIL_REGEX = /^[^\s@]+@(student\.)?walisongo\.ac\.id$/i;

export function isWalisongoEmail(email: string): boolean {
  return WALISONGO_EMAIL_REGEX.test(email.trim());
}

export const registerSchema = z.object({
  nama: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(100),
  email: z
    .string()
    .trim()
    .email("Format email tidak valid")
    .max(100)
    .refine(isWalisongoEmail, {
      message:
        "Email wajib menggunakan domain @walisongo.ac.id atau @student.walisongo.ac.id",
    }),
  password: z.string().min(6, "Password minimal 6 karakter").max(100),
  program_studi: z.string().trim().min(2, "Program studi wajib diisi").max(100),
  no_hp: z
    .string()
    .trim()
    .min(9, "Nomor HP minimal 9 digit")
    .max(20, "Nomor HP maksimal 20 karakter"),
});

export const adminUserCreateSchema = z.object({
  nama: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(100),
  email: z.string().trim().email("Format email tidak valid").max(100),
  password: z.string().min(6, "Password minimal 6 karakter").max(100),
  program_studi: z.string().trim().min(2, "Program studi wajib diisi").max(100),
  no_hp: z
    .string()
    .trim()
    .min(9, "Nomor HP minimal 9 digit")
    .max(20, "Nomor HP maksimal 20 karakter"),
  role: z.enum(["peminjam", "admin_sarana"]),
});

export const adminUserUpdateSchema = z.object({
  nama: z.string().trim().min(3, "Nama minimal 3 karakter").max(100),
  email: z.string().trim().email("Format email tidak valid").max(100),
  role: z.enum(["peminjam", "admin_sarana"]),
  program_studi: z.string().trim().min(2, "Program studi wajib diisi").max(100),
  no_hp: z.string().trim().min(9, "Nomor HP minimal 9 digit").max(20),
  password: z.string().min(6, "Password minimal 6 karakter").max(100).optional().or(z.literal("")),
});

export const gedungSchema = z.object({
  nama_gedung: z.string().trim().min(3, "Nama gedung minimal 3 karakter").max(100),
  lokasi: z.string().trim().min(5, "Lokasi gedung minimal 5 karakter").max(150),
});

export const kategoriSchema = z.object({
  nama_kategori: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(50),
});

export const asetSchema = z.object({
  id_gedung: z.coerce.number().int().positive("Gedung wajib dipilih"),
  id_kategori: z.coerce.number().int().positive("Kategori wajib dipilih"),
  nama_aset: z.string().trim().min(3, "Nama aset minimal 3 karakter").max(150),
  kapasitas_jumlah: z.coerce
    .number()
    .int("Kapasitas/jumlah harus bilangan bulat")
    .min(1, "Kapasitas/jumlah minimal 1"),
  kondisi: z.enum(["Baik", "Perlu Perawatan", "Rusak"]),
  status: z.enum(["Tersedia", "Dipinjam", "Tidak Tersedia"]),
  gambar: z.string().trim().max(500).optional().nullable(),
});

export const jadwalKuliahSchema = z
  .object({
    id_aset: z.coerce.number().int().positive("Ruangan wajib dipilih"),
    hari: z.enum(["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]),
    jam_mulai: z.string().regex(/^\d{2}:\d{2}$/, "Format jam mulai harus HH:mm"),
    jam_selesai: z.string().regex(/^\d{2}:\d{2}$/, "Format jam selesai harus HH:mm"),
    mata_kuliah: z.string().trim().max(150).optional().nullable(),
  })
  .refine((data) => data.jam_selesai > data.jam_mulai, {
    message: "Jam selesai harus lebih besar dari jam mulai",
    path: ["jam_selesai"],
  });

export const transaksiBaseSchema = z
  .object({
    id_aset: z.coerce.number().int().positive("Aset wajib dipilih"),
    tgl_mulai: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal mulai tidak valid"),
    jam_mulai: z.string().regex(/^\d{2}:\d{2}$/, "Format jam mulai harus HH:mm"),
    tgl_selesai: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal selesai tidak valid"),
    jam_selesai: z.string().regex(/^\d{2}:\d{2}$/, "Format jam selesai harus HH:mm"),
    jumlah: z.coerce.number().int("Jumlah harus bilangan bulat").min(1, "Jumlah minimal 1"),
    keperluan: z
      .string()
      .trim()
      .min(5, "Keperluan wajib diisi minimal 5 karakter")
      .max(1000),
    lampiran: z.string().trim().min(1, "Lampiran surat permohonan wajib diunggah"),
  })
  .refine(
    (data) => `${data.tgl_selesai}T${data.jam_selesai}` > `${data.tgl_mulai}T${data.jam_mulai}`,
    {
      message: "Waktu selesai harus lebih besar dari waktu mulai",
      path: ["jam_selesai"],
    }
  );

export function validateNotInPast(
  tglMulai: string,
  jamMulai: string,
  nowDateTimeStr: string
): { valid: boolean; message?: string } {
  const startStr = `${tglMulai}T${jamMulai}`;
  if (startStr < nowDateTimeStr) {
    return {
      valid: false,
      message: "Tanggal dan jam mulai pengajuan baru tidak boleh di masa lalu",
    };
  }
  return { valid: true };
}

export const statusUpdateSchema = z
  .object({
    status: z.enum(["Disetujui", "Ditolak", "Selesai"]),
    catatan_admin: z.string().trim().max(1000).optional().nullable(),
  })
  .refine(
    (data) => {
      if (data.status === "Ditolak") {
        return Boolean(data.catatan_admin && data.catatan_admin.trim().length >= 3);
      }
      return true;
    },
    {
      message: "Penolakan pengajuan wajib menyertakan catatan admin minimal 3 karakter",
      path: ["catatan_admin"],
    }
  );

export const pengembalianSchema = z.object({
  tgl_kembali: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal kembali tidak valid"),
  kondisi_kembali: z.enum(["baik", "rusak"]),
  catatan: z.string().trim().max(1000).optional().nullable(),
  perbarui_kondisi_aset: z.boolean().optional(),
});

export function validateUploadFileMeta(
  fileName: string,
  fileSize: number
): { valid: boolean; error?: string; extension?: string } {
  const lower = fileName.toLowerCase();
  const dotIdx = lower.lastIndexOf(".");
  const ext = dotIdx >= 0 ? lower.slice(dotIdx) : "";
  if (!ALLOWED_UPLOAD_EXTENSIONS.includes(ext as (typeof ALLOWED_UPLOAD_EXTENSIONS)[number])) {
    return {
      valid: false,
      error: "Format file tidak didukung. Gunakan PDF, DOCX, JPG, JPEG, atau PNG.",
    };
  }
  if (fileSize <= 0) {
    return { valid: false, error: "File tidak boleh kosong." };
  }
  if (fileSize > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      error: "Ukuran file melebihi batas maksimal 5 MB.",
    };
  }
  return { valid: true, extension: ext };
}
