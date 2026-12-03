# Saintek Space — Sistem Informasi Peminjaman Barang dan Booking Ruangan FST UIN Walisongo Semarang

Aplikasi web full-stack untuk pengelolaan peminjaman barang inventaris dan booking ruangan di Fakultas Sains dan Teknologi (FST) Universitas Islam Negeri (UIN) Walisongo Semarang. Dikembangkan untuk memenuhi Final Project mata kuliah **Sistem Informasi Manajemen**.

---

## Fitur Utama

1. **Halaman Publik & Katalog Real-Time:** Beranda dengan ringkasan ketersediaan aset live, Katalog Ruangan & Barang dengan filter Gedung, Kategori, Status, serta halaman Cara Kerja dan Tentang Kami.
2. **Deteksi Jadwal Kuliah & Slot Kosong Ruangan:** Otomatis membaca hari dari tanggal yang dipilih, memadukan `jadwal_kuliah` rutin dan transaksi aktif (`Menunggu`/`Disetujui`), dan menampilkan slot kosong (07:00–21:00) yang bisa diklik langsung.
3. **Cek Bentrok & Validasi Stok Otomatis:**
   - **Booking Ruangan:** Menolak pengajuan (HTTP 409) jika waktu beririsan dengan jadwal kuliah rutin atau transaksi booking lain.
   - **Peminjaman Barang:** Menghitung total unit terpinjam pada rentang waktu beririsan dan menolak jika melebihi `kapasitas_jumlah`.
4. **Upload Surat Permohonan:** Validasi ekstensi (`.pdf`, `.docx`, `.jpg`, `.jpeg`, `.png`) maksimal 5 MB ke `/public/uploads/`.
5. **Alur Persetujuan & Pengembalian Barang:** Workflow `Menunggu` -> `Disetujui` / `Ditolak` (wajib catatan admin), penyelesaian otomatis booking ruangan setelah waktu berlalu, dan pencatatan pengembalian barang (`baik`/`rusak`) untuk menyelesaikan peminjaman barang.
6. **Kalender Jadwal Interaktif:** Tampilan Bulan, Minggu, dan Hari untuk seluruh transaksi berstatus `Disetujui`.
7. **Panel Admin Sarana:** Persetujuan pengajuan, pengembalian barang, serta CRUD Gedung, Kategori, Aset, Jadwal Kuliah, dan Pengguna.
8. **Laporan & Rekapitulasi Pimpinan/Admin:** Filter periode/gedung/kategori/aset/status, KPI ringkas, grafik Recharts, Export CSV, dan Cetak Laporan (Print-friendly PDF).
9. **RBAC (Role-Based Access Control):** Pemisahan hak akses di level UI, Middleware, dan API Route untuk role `peminjam`, `admin_sarana`, dan `pimpinan`.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling & UI:** Tailwind CSS v4 + komponen UI bergaya shadcn/ui + Lucide Icons
- **Database & ORM:** Prisma ORM + SQLite (`prisma/dev.db`) + dokumentasi DDL [`prisma/schema.sql`](prisma/schema.sql)
- **Autentikasi:** JWT (`jose`) pada HTTP-only cookie + `bcryptjs`
- **Validasi:** Zod (frontend & backend)
- **Grafik & Pengujian:** Recharts + Vitest

---

## Cara Instalasi & Menjalankan Secara Lokal

### Prasyarat
- Node.js 20+ dan npm

### Langkah Instalasi

1. **Instal seluruh dependensi:**
   ```bash
   npm install
   ```

2. **Siapkan environment variable:**
   Pastikan file `.env` berisi:
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="saintek-space-fst-uin-walisongo-semarang-2026-secret-key"
   ```

3. **Generate Prisma Client, Push Skema Database, dan Isi Seed Data:**
   ```bash
   npm run db:setup
   ```
   *(Menjalankan `prisma generate && prisma db push && tsx prisma/seed.ts`)*

4. **Jalankan Server Development:**
   ```bash
   npm run dev
   ```
   Buka browser dan akses `http://localhost:3000`.

5. **Jalankan Automated Test (Vitest) & Type Check:**
   ```bash
   npm test
   npm run lint
   ```

6. **Build & Jalankan Mode Produksi:**
   ```bash
   npm run build
   npm run start
   ```

---

## Daftar Akun Demo

Seluruh akun demo di bawah ini dibuat otomatis oleh `prisma/seed.ts` dan juga tersedia tombol *Masuk Instan* pada halaman `/login`:

| Role | Email | Password | Hak Akses |
| :--- | :--- | :--- | :--- |
| `peminjam` | `mahasiswa@walisongo.ac.id` | `password123` | Cek katalog & slot kosong, ajukan booking/pinjam + upload surat, lihat kalender & riwayat milik sendiri |
| `admin_sarana` | `admin.sarana@walisongo.ac.id` | `password123` | Semua akses pemantauan + persetujuan pengajuan, pencatatan pengembalian, CRUD master data & user, laporan |
| `pimpinan` | `dekan.fst@walisongo.ac.id` | `password123` | Akses read-only ke dashboard analitik, kalender jadwal, riwayat seluruh transaksi, laporan & export CSV/PDF |

---

## Struktur Folder

```text
├── prisma/
│   ├── schema.prisma          # Skema Prisma (7 tabel inti)
│   ├── schema.sql             # Export DDL SQL untuk dokumentasi
│   ├── seed.ts                # Seeder data realistis FST UIN Walisongo
│   └── dev.db                 # Database SQLite lokal (hasil db:push)
├── public/
│   └── uploads/               # Penyimpanan lokal lampiran surat permohonan
├── src/
│   ├── app/
│   │   ├── api/               # REST API Route Handlers (auth, aset, upload, transaksi, kalender, laporan, admin/*)
│   │   ├── admin/             # Panel Admin Sarana (terproteksi admin_sarana)
│   │   ├── ajukan/            # Formulir pengajuan booking/peminjaman
│   │   ├── aset/[id]/         # Detail aset, jadwal kuliah & slot kosong interaktif
│   │   ├── cara-kerja/        # Halaman publik panduan alur sistem
│   │   ├── dashboard/         # Dashboard ringkasan sesuai role
│   │   ├── kalender/          # Kalender jadwal (Bulan/Minggu/Hari)
│   │   ├── katalog/           # Katalog ruangan & barang publik
│   │   ├── laporan/           # Panel laporan & rekapitulasi pimpinan/admin
│   │   ├── login/             # Halaman masuk + info akun demo
│   │   ├── register/          # Halaman registrasi akun peminjam
│   │   ├── riwayat/           # Riwayat & status pengajuan
│   │   ├── tentang-kami/      # Profil Tim Kelompok 5 TI FST & Dosen Pengampu
│   │   ├── globals.css        # Styling global Tailwind v4 & aturan print
│   │   ├── layout.tsx         # Root layout dengan Navbar & Footer
│   │   └── page.tsx           # Beranda publik real-time
│   ├── components/            # Komponen UI reusable & client views
│   ├── lib/
│   │   ├── api-auth.ts        # Helper proteksi autentikasi & role pada API route
│   │   ├── auth.ts            # JWT cookie session & bcrypt hashing
│   │   ├── prisma.ts          # Singleton PrismaClient
│   │   ├── rbac.ts            # Matriks dan helper RBAC per role & rute
│   │   ├── scheduling.ts      # Mesin cek bentrok ruangan, stok barang & slot kosong
│   │   ├── utils.ts           # Utilitas format tanggal Indonesia & zona waktu Jakarta
│   │   ├── validations.ts     # Skema validasi Zod (frontend & backend)
│   │   └── workflow.ts        # State machine transisi status & auto-complete ruangan
│   └── middleware.ts          # Next.js middleware proteksi halaman & RBAC
├── tests/
│   ├── integration-db.test.ts # Integration test Prisma & SQLite
│   ├── scheduling.test.ts     # Unit test cek bentrok ruangan & validasi stok barang
│   └── workflow-rbac.test.ts  # Unit test transisi status, RBAC, Zod & upload file
├── DOKUMENTASI_PENGUJIAN.md   # ERD Mermaid, relasi 7 tabel, Black-Box Testing & hasil test
└── vitest.config.ts
```

---

## Tim Pengembang — Kelompok 5 (Prodi Teknologi Informasi FST UIN Walisongo)

- **Haikal Bagus Aditya** (25080960005)
- **Ervian Sandy Kurniawan** (25080960013)
- **Adilia Husna Ra'idah** (25080960020)
- **Ahmad Arsyadal Haq** (25080960028)
- **Nabila Anggun Pratiwi** (25080960036)
- **Dosen Pengampu:** Pak Syaiful Bakhri, M.SI
