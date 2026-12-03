import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function formatDateOffset(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function main() {
  console.log("Memulai seeding database Saintek Space FST UIN Walisongo...");

  // Bersihkan data lama secara berurutan agar idempotent
  await prisma.pengembalian.deleteMany();
  await prisma.transaksi.deleteMany();
  await prisma.jadwalKuliah.deleteMany();
  await prisma.aset.deleteMany();
  await prisma.kategori.deleteMany();
  await prisma.gedung.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash("password123", 10);

  // 1. Users (3 akun demo + 2 user tambahan realistis)
  const peminjam = await prisma.user.create({
    data: {
      nama: "Haikal Bagus Aditya",
      email: "mahasiswa@walisongo.ac.id",
      password: hashedPassword,
      role: "peminjam",
      program_studi: "Teknologi Informasi",
      no_hp: "081234567801",
    },
  });

  const adminSarana = await prisma.user.create({
    data: {
      nama: "Petugas Sarpras FST",
      email: "admin.sarana@walisongo.ac.id",
      password: hashedPassword,
      role: "admin_sarana",
      program_studi: "Bagian Umum & Sarana FST",
      no_hp: "081234567802",
    },
  });

  const peminjamOrmawa = await prisma.user.create({
    data: {
      nama: "Nabila Anggun Pratiwi",
      email: "hmj.ti@walisongo.ac.id",
      password: hashedPassword,
      role: "peminjam",
      program_studi: "Teknologi Informasi",
      no_hp: "081234567804",
    },
  });

  // 2. Gedung FST
  const gedungDekanat = await prisma.gedung.create({
    data: {
      nama_gedung: "Gedung Dekanat & Teater FST",
      lokasi: "Kampus 3 UIN Walisongo, Jl. Prof. Hamka Km. 2 Ngaliyan, Semarang",
    },
  });

  const gedungIsdb = await prisma.gedung.create({
    data: {
      nama_gedung: "Gedung Perkuliahan IsDB Saintek",
      lokasi: "Kompleks IsDB Lantai 1–4, Kampus 3 UIN Walisongo Semarang",
    },
  });

  const gedungLab = await prisma.gedung.create({
    data: {
      nama_gedung: "Gedung Laboratorium Terpadu FST",
      lokasi: "Zona Sains Terpadu, Kampus 3 UIN Walisongo Semarang",
    },
  });

  // 3. Kategori
  const katRuangan = await prisma.kategori.create({
    data: { nama_kategori: "Ruangan" },
  });

  const katBarang = await prisma.kategori.create({
    data: { nama_kategori: "Barang" },
  });

  // 4. Aset (7 Ruangan + 7 Barang)
  const ruangTeater = await prisma.aset.create({
    data: {
      id_gedung: gedungDekanat.id_gedung,
      id_kategori: katRuangan.id_kategori,
      nama_aset: "Ruang Teater FST",
      kapasitas_jumlah: 180,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  const ruangSidang = await prisma.aset.create({
    data: {
      id_gedung: gedungDekanat.id_gedung,
      id_kategori: katRuangan.id_kategori,
      nama_aset: "Ruang Sidang FST",
      kapasitas_jumlah: 35,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  const ruangRapatDekanat = await prisma.aset.create({
    data: {
      id_gedung: gedungDekanat.id_gedung,
      id_kategori: katRuangan.id_kategori,
      nama_aset: "Ruang Rapat Dekanat",
      kapasitas_jumlah: 24,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  const ruangK201 = await prisma.aset.create({
    data: {
      id_gedung: gedungIsdb.id_gedung,
      id_kategori: katRuangan.id_kategori,
      nama_aset: "Ruang Kelas K-201",
      kapasitas_jumlah: 45,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  const ruangK202 = await prisma.aset.create({
    data: {
      id_gedung: gedungIsdb.id_gedung,
      id_kategori: katRuangan.id_kategori,
      nama_aset: "Ruang Kelas K-202",
      kapasitas_jumlah: 45,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  const labKomputasi = await prisma.aset.create({
    data: {
      id_gedung: gedungLab.id_gedung,
      id_kategori: katRuangan.id_kategori,
      nama_aset: "Lab Komputasi TI",
      kapasitas_jumlah: 40,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  const labBiologi = await prisma.aset.create({
    data: {
      id_gedung: gedungLab.id_gedung,
      id_kategori: katRuangan.id_kategori,
      nama_aset: "Ruang Seminar Lab Terpadu",
      kapasitas_jumlah: 60,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  // Barang
  const proyektor = await prisma.aset.create({
    data: {
      id_gedung: gedungIsdb.id_gedung,
      id_kategori: katBarang.id_kategori,
      nama_aset: "Proyektor Epson EB-X500",
      kapasitas_jumlah: 6,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  const kameraDslr = await prisma.aset.create({
    data: {
      id_gedung: gedungDekanat.id_gedung,
      id_kategori: katBarang.id_kategori,
      nama_aset: "Kamera DSLR Canon EOS 80D",
      kapasitas_jumlah: 3,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  const soundSystem = await prisma.aset.create({
    data: {
      id_gedung: gedungDekanat.id_gedung,
      id_kategori: katBarang.id_kategori,
      nama_aset: "Paket Sound System Portable",
      kapasitas_jumlah: 2,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  const micWireless = await prisma.aset.create({
    data: {
      id_gedung: gedungDekanat.id_gedung,
      id_kategori: katBarang.id_kategori,
      nama_aset: "Mic Wireless Shure Dual Set",
      kapasitas_jumlah: 5,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  const tripod = await prisma.aset.create({
    data: {
      id_gedung: gedungLab.id_gedung,
      id_kategori: katBarang.id_kategori,
      nama_aset: "Tripod Kamera Manfrotto",
      kapasitas_jumlah: 4,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  const kabelHdmi = await prisma.aset.create({
    data: {
      id_gedung: gedungIsdb.id_gedung,
      id_kategori: katBarang.id_kategori,
      nama_aset: "Kabel HDMI 10m & Converter USB-C",
      kapasitas_jumlah: 8,
      kondisi: "Baik",
      status: "Tersedia",
    },
  });

  await prisma.aset.create({
    data: {
      id_gedung: gedungLab.id_gedung,
      id_kategori: katBarang.id_kategori,
      nama_aset: "Pointer Presentasi Logitech R400",
      kapasitas_jumlah: 5,
      kondisi: "Perlu Perawatan",
      status: "Tersedia",
    },
  });

  // 5. Jadwal Kuliah (14 jadwal rutin Senin s.d. Sabtu)
  await prisma.jadwalKuliah.createMany({
    data: [
      { id_aset: ruangK201.id_aset, hari: "Senin", jam_mulai: "07:00", jam_selesai: "09:30", mata_kuliah: "Sistem Informasi Manajemen (TI-3A)" },
      { id_aset: ruangK201.id_aset, hari: "Senin", jam_mulai: "10:00", jam_selesai: "12:30", mata_kuliah: "Rekayasa Perangkat Lunak (TI-3B)" },
      { id_aset: ruangK201.id_aset, hari: "Rabu", jam_mulai: "08:00", jam_selesai: "10:30", mata_kuliah: "Basis Data Lanjut (TI-3A)" },
      { id_aset: ruangK201.id_aset, hari: "Kamis", jam_mulai: "13:00", jam_selesai: "15:30", mata_kuliah: "Arsitektur Enterprise (TI-5A)" },
      { id_aset: ruangK202.id_aset, hari: "Selasa", jam_mulai: "07:30", jam_selesai: "10:00", mata_kuliah: "Struktur Data & Algoritma (TI-2A)" },
      { id_aset: ruangK202.id_aset, hari: "Selasa", jam_mulai: "13:00", jam_selesai: "15:30", mata_kuliah: "Kalkulus Lanjut (Mat-2B)" },
      { id_aset: ruangK202.id_aset, hari: "Jumat", jam_mulai: "08:00", jam_selesai: "10:30", mata_kuliah: "Etika Profesi TI (TI-5B)" },
      { id_aset: labKomputasi.id_aset, hari: "Senin", jam_mulai: "13:00", jam_selesai: "15:30", mata_kuliah: "Praktikum Pemrograman Web (TI-3A)" },
      { id_aset: labKomputasi.id_aset, hari: "Selasa", jam_mulai: "09:00", jam_selesai: "11:30", mata_kuliah: "Praktikum Jaringan Komputer (TI-4A)" },
      { id_aset: labKomputasi.id_aset, hari: "Rabu", jam_mulai: "13:00", jam_selesai: "16:00", mata_kuliah: "Praktikum Kecerdasan Buatan (TI-5A)" },
      { id_aset: labKomputasi.id_aset, hari: "Kamis", jam_mulai: "08:00", jam_selesai: "11:00", mata_kuliah: "Praktikum Keamanan Siber (TI-6A)" },
      { id_aset: labKomputasi.id_aset, hari: "Sabtu", jam_mulai: "08:00", jam_selesai: "11:00", mata_kuliah: "Sertifikasi Kompetensi Jaringan" },
      { id_aset: ruangSidang.id_aset, hari: "Rabu", jam_mulai: "09:00", jam_selesai: "12:00", mata_kuliah: "Sidang Proposal Skripsi FST" },
      { id_aset: ruangTeater.id_aset, hari: "Jumat", jam_mulai: "13:30", jam_selesai: "16:00", mata_kuliah: "Studium Generale Fakultas Saintek" },
    ],
  });

  // 6. Transaksi (variasi status: Menunggu, Disetujui, Ditolak, Selesai)
  const tglKemarin2 = formatDateOffset(-4);
  const tglKemarin1 = formatDateOffset(-2);
  const tglHariIni = formatDateOffset(0);
  const tglBesok = formatDateOffset(1);
  const tglLusa = formatDateOffset(2);
  const tglMingguDepan = formatDateOffset(5);

  // Transaksi 1: Selesai (Booking ruangan masa lalu)
  await prisma.transaksi.create({
    data: {
      id_user: peminjam.id_user,
      id_aset: ruangTeater.id_aset,
      jenis: "booking",
      tgl_mulai: tglKemarin2,
      jam_mulai: "09:00",
      tgl_selesai: tglKemarin2,
      jam_selesai: "12:00",
      jumlah: 1,
      keperluan: "Seminar Nasional Teknologi Informasi & Sains Terapan HMJ TI",
      lampiran: "/uploads/contoh-surat-seminar.pdf",
      status: "Selesai",
      catatan_admin: "Disetujui, harap jaga kebersihan ruang teater.",
    },
  });

  // Transaksi 2: Selesai + Pengembalian Baik (Peminjaman barang)
  const txBarangSelesai1 = await prisma.transaksi.create({
    data: {
      id_user: peminjamOrmawa.id_user,
      id_aset: proyektor.id_aset,
      jenis: "peminjaman",
      tgl_mulai: tglKemarin2,
      jam_mulai: "08:00",
      tgl_selesai: tglKemarin2,
      jam_selesai: "16:00",
      jumlah: 2,
      keperluan: "Workshop UI/UX Mahasiswa Baru Prodi TI",
      lampiran: "/uploads/contoh-surat-workshop.pdf",
      status: "Selesai",
      catatan_admin: "Silakan ambil unit di loket Sarpras Gedung Dekanat.",
    },
  });

  await prisma.pengembalian.create({
    data: {
      id_transaksi: txBarangSelesai1.id_transaksi,
      tgl_kembali: tglKemarin2,
      kondisi_kembali: "baik",
      catatan: "2 unit proyektor lengkap dengan tas dan kabel power dalam kondisi baik.",
    },
  });

  // Transaksi 3: Selesai + Pengembalian Rusak (Peminjaman barang)
  const txBarangSelesai2 = await prisma.transaksi.create({
    data: {
      id_user: peminjam.id_user,
      id_aset: micWireless.id_aset,
      jenis: "peminjaman",
      tgl_mulai: tglKemarin1,
      jam_mulai: "13:00",
      tgl_selesai: tglKemarin1,
      jam_selesai: "17:00",
      jumlah: 2,
      keperluan: "Diskusi Panel Mahasiswa Saintek",
      lampiran: "/uploads/contoh-surat-diskusi.pdf",
      status: "Selesai",
      catatan_admin: "Disetujui untuk kegiatan UKM Saintek.",
    },
  });

  await prisma.pengembalian.create({
    data: {
      id_transaksi: txBarangSelesai2.id_transaksi,
      tgl_kembali: tglKemarin1,
      kondisi_kembali: "rusak",
      catatan: "1 unit mic mengalami gangguan sinyal/antena patah ringan, perlu servis.",
    },
  });

  // Transaksi 4: Disetujui (Booking ruangan besok - tampil di Kalender)
  await prisma.transaksi.create({
    data: {
      id_user: peminjam.id_user,
      id_aset: ruangTeater.id_aset,
      jenis: "booking",
      tgl_mulai: tglBesok,
      jam_mulai: "09:00",
      tgl_selesai: tglBesok,
      jam_selesai: "12:00",
      jumlah: 1,
      keperluan: "Kuliah Umum Inovasi AI & Sistem Informasi Manajemen",
      lampiran: "/uploads/contoh-surat-kuliah-umum.pdf",
      status: "Disetujui",
      catatan_admin: "Ruang Teater telah dijadwalkan. Koordinasi dengan teknisi audio H-1.",
    },
  });

  // Transaksi 5: Disetujui (Peminjaman barang besok - tampil di Kalender & kurangi stok tersedia)
  await prisma.transaksi.create({
    data: {
      id_user: peminjamOrmawa.id_user,
      id_aset: kameraDslr.id_aset,
      jenis: "peminjaman",
      tgl_mulai: tglBesok,
      jam_mulai: "08:00",
      tgl_selesai: tglLusa,
      jam_selesai: "16:00",
      jumlah: 2,
      keperluan: "Dokumentasi Kegiatan Kuliah Umum & Pekan Ilmiah FST",
      lampiran: "/uploads/contoh-surat-dokumentasi.pdf",
      status: "Disetujui",
      catatan_admin: "Disetujui 2 unit Canon 80D beserta baterai cadangan.",
    },
  });

  // Transaksi 6: Disetujui (Booking ruangan hari ini atau lusa)
  await prisma.transaksi.create({
    data: {
      id_user: peminjamOrmawa.id_user,
      id_aset: labBiologi.id_aset,
      jenis: "booking",
      tgl_mulai: tglLusa,
      jam_mulai: "10:00",
      tgl_selesai: tglLusa,
      jam_selesai: "13:00",
      jumlah: 1,
      keperluan: "Pelatihan Penulisan Karya Ilmiah Mahasiswa FST",
      lampiran: "/uploads/contoh-surat-pelatihan.pdf",
      status: "Disetujui",
      catatan_admin: "Disetujui. Pastikan AC dan proyektor dimatikan setelah selesai.",
    },
  });

  // Transaksi 7: Menunggu (Booking ruangan minggu depan)
  await prisma.transaksi.create({
    data: {
      id_user: peminjam.id_user,
      id_aset: ruangRapatDekanat.id_aset,
      jenis: "booking",
      tgl_mulai: tglMingguDepan,
      jam_mulai: "13:00",
      tgl_selesai: tglMingguDepan,
      jam_selesai: "15:00",
      jumlah: 1,
      keperluan: "Rapat Koordinasi Panitia Saintek Expo 2026",
      lampiran: "/uploads/contoh-surat-rapat.pdf",
      status: "Menunggu",
      catatan_admin: null,
    },
  });

  // Transaksi 8: Menunggu (Peminjaman barang)
  await prisma.transaksi.create({
    data: {
      id_user: peminjam.id_user,
      id_aset: soundSystem.id_aset,
      jenis: "peminjaman",
      tgl_mulai: tglMingguDepan,
      jam_mulai: "08:00",
      tgl_selesai: tglMingguDepan,
      jam_selesai: "16:00",
      jumlah: 1,
      keperluan: "Pengabdian Masyarakat Prodi TI di Lingkungan Kampus 3",
      lampiran: "/uploads/contoh-surat-pengabdian.pdf",
      status: "Menunggu",
      catatan_admin: null,
    },
  });

  // Transaksi 9: Ditolak
  await prisma.transaksi.create({
    data: {
      id_user: peminjamOrmawa.id_user,
      id_aset: ruangSidang.id_aset,
      jenis: "booking",
      tgl_mulai: tglHariIni,
      jam_mulai: "19:00",
      tgl_selesai: tglHariIni,
      jam_selesai: "21:00",
      jumlah: 1,
      keperluan: "Rapat Internal Malam Organisasi",
      lampiran: "/uploads/contoh-surat-malam.pdf",
      status: "Ditolak",
      catatan_admin: "Mohon maaf, Ruang Sidang sedang dilakukan pemeliharaan kelistrikan di sore-malam hari.",
    },
  });

  console.log("Seeding selesai! Akun demo siap digunakan (password: password123).");
  console.log(`Admin: ${adminSarana.email}, Peminjam: ${peminjam.email}`);
}

main()
  .catch((e) => {
    console.error("Gagal melakukan seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
