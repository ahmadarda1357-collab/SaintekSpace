# Dokumentasi Perancangan Basis Data & Pengujian Sistem — Saintek Space

**Nama Sistem:** Saintek Space: Sistem Informasi Peminjaman Barang dan Booking Ruangan Fakultas Sains dan Teknologi (FST) UIN Walisongo Semarang  
**Tim Pengembang:** Kelompok 5 Prodi Teknologi Informasi FST UIN Walisongo Semarang  
**Dosen Pengampu:** Pak Syaiful Bakhri, M.SI

---

## 1. Entity Relationship Diagram (ERD — 7 Tabel Inti)

```mermaid
erDiagram
    users ||--o{ transaksi : "mengajukan (1:N)"
    gedung ||--o{ aset : "memiliki (1:N)"
    kategori ||--o{ aset : "mengelompokkan (1:N)"
    aset ||--o{ jadwal_kuliah : "memiliki jadwal rutin (1:N)"
    aset ||--o{ transaksi : "dipinjam atau dibooking (1:N)"
    transaksi ||--o| pengembalian : "dicatat pengembalian (1:1)"

    users {
        int id_user PK
        varchar nama
        varchar email UK
        varchar password
        enum role
        varchar program_studi
        varchar no_hp
    }

    gedung {
        int id_gedung PK
        varchar nama_gedung
        varchar lokasi
    }

    kategori {
        int id_kategori PK
        varchar nama_kategori UK
    }

    aset {
        int id_aset PK
        int id_gedung FK
        int id_kategori FK
        varchar nama_aset
        int kapasitas_jumlah
        varchar kondisi
        varchar status
    }

    jadwal_kuliah {
        int id_jadwal PK
        int id_aset FK
        varchar hari
        varchar jam_mulai
        varchar jam_selesai
        varchar mata_kuliah
    }

    transaksi {
        int id_transaksi PK
        int id_user FK
        int id_aset FK
        enum jenis
        date tgl_mulai
        time jam_mulai
        date tgl_selesai
        time jam_selesai
        int jumlah
        text keperluan
        varchar lampiran
        enum status
        text catatan_admin
    }

    pengembalian {
        int id_pengembalian PK
        int id_transaksi FK
        date tgl_kembali
        enum kondisi_kembali
        text catatan
    }
```

### Penjelasan Relasi 7 Tabel Inti

1. **`users` -> `transaksi` (`1:N`)**  
   Satu akun pengguna (`peminjam`, `admin_sarana`, atau `pimpinan`) dapat memiliki banyak riwayat pengajuan transaksi melalui foreign key `transaksi.id_user`.
2. **`gedung` -> `aset` (`1:N`)**  
   Satu gedung FST (seperti Gedung Dekanat & Teater FST, Gedung Perkuliahan IsDB Saintek, atau Gedung Laboratorium Terpadu FST) menaungi banyak aset ruangan maupun barang melalui `aset.id_gedung`.
3. **`kategori` -> `aset` (`1:N`)**  
   Mengelompokkan aset menjadi kategori `Ruangan` atau `Barang` melalui `aset.id_kategori`. Kategori menentukan apakah aset diperlakukan sebagai booking ruangan atau peminjaman stok unit.
4. **`aset` -> `jadwal_kuliah` (`1:N`)**  
   Khusus aset berkategori `Ruangan`, satu ruangan memiliki banyak jadwal perkuliahan rutin (`Senin` s.d. `Sabtu`) melalui `jadwal_kuliah.id_aset`. Tabel ini menjadi acuan deteksi slot kosong dan pencegahan bentrok otomatis.
5. **`aset` -> `transaksi` (`1:N`)**  
   Satu aset dapat diajukan pada banyak transaksi di waktu yang berbeda melalui `transaksi.id_aset`.
6. **`transaksi` -> `pengembalian` (`1:1`)**  
   Relasi satu-ke-satu (`id_transaksi` bersifat `UNIQUE` pada tabel `pengembalian`) khusus transaksi berjenis `peminjaman` barang. Status peminjaman barang hanya dapat berpindah dari `Disetujui` ke `Selesai` setelah data pada tabel `pengembalian` tercatat.

---

## 2. Pengujian Black-Box Testing

Tabel skenario pengujian fungsional sistem berikut mencakup seluruh 9 fitur utama, validasi bentrok jadwal, validasi stok barang, upload lampiran surat, dan hak akses RBAC:

| No | Modul / Fitur | Skenario Uji | Input | Hasil yang Diharapkan | Hasil Aktual | Status |
| :-- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Halaman Publik & Katalog** | Menampilkan ringkasan ketersediaan real-time di Beranda dan memfilter aset pada Katalog | Pilih filter Gedung = *Gedung Perkuliahan IsDB Saintek*, Kategori = *Ruangan*, Kata Kunci = *K-201* | Beranda menampilkan jumlah ruangan & barang siap pinjam; Katalog menampilkan *Ruang Kelas K-201* beserta kapasitas dan statusnya | Beranda menampilkan metrik live dan Katalog memfilter *Ruang Kelas K-201* secara akurat | Lulus |
| 2 | **Autentikasi & Registrasi** | Login dengan kredensial valid dan registrasi akun peminjam baru | Email `mahasiswa@walisongo.ac.id`, Password `password123` (atau daftar email baru belum terdaftar) | Sistem memvalidasi hash bcrypt, menerbitkan JWT HTTP-only cookie, dan mengarahkan ke `/dashboard` sesuai role | Login & registrasi berhasil, cookie sesi tersimpan dan diarahkan ke `/dashboard` | Lulus |
| 3 | **Jadwal Kuliah & Slot Kosong Ruangan** | Memeriksa deteksi hari otomatis dan daftar slot kosong/terisi pada halaman Detail Aset | Pilih aset *Ruang Kelas K-201* dan tanggal hari *Senin* (`2026-12-07`) | Slot `07:00–09:30` dan `10:00–12:30` berstatus *Kuliah*, sedangkan slot di luar jadwal tampil hijau (*Kosong*) dan dapat diklik ke `/ajukan` | Slot *Kuliah* dan *Kosong* tampil sesuai jadwal Senin; klik slot *Kosong* otomatis mengisi jam di `/ajukan` | Lulus |
| 4 | **Cek Bentrok Ruangan vs Jadwal Kuliah** | Mengajukan booking ruangan pada jam yang beririsan dengan jadwal kuliah rutin | *Ruang Kelas K-201*, Senin `2026-12-07`, jam `08:30–10:00`, lampiran PDF valid | Backend menolak pengajuan dengan HTTP `409 Conflict` dan pesan detail nama mata kuliah serta jam yang bentrok | Pengajuan ditolak dengan HTTP `409` beserta pesan bentrok *Sistem Informasi Manajemen* | Lulus |
| 5 | **Cek Bentrok Ruangan vs Transaksi Lain** | Mengajukan booking ruangan pada rentang waktu yang beririsan dengan transaksi `Menunggu` atau `Disetujui` | Ruangan sama, tanggal & jam beririsan dengan transaksi berstatus `Menunggu`/`Disetujui` | Backend menolak pengajuan dengan HTTP `409 Conflict` dan menampilkan detail transaksi yang bentrok | Pengajuan ditolak dengan HTTP `409`; pengajuan pada jam yang bentrok dengan status `Ditolak` tetap diizinkan | Lulus |
| 6 | **Peminjaman Barang & Validasi Stok** | Mengajukan jumlah unit barang melebihi sisa stok tersedia pada rentang waktu yang beririsan | *Kamera DSLR Canon EOS 80D* (stok 3, sedang disetujui 2 unit), ajukan `2` unit pada waktu beririsan | Backend menolak pengajuan dengan HTTP `409 Conflict` dan menginformasikan sisa stok tersedia (`1` unit) | Pengajuan `2` unit ditolak (`409`); pengajuan `1` unit berhasil tersimpan berstatus `Menunggu` | Lulus |
| 7 | **Upload Surat Permohonan & Validasi Zod** | Mengunggah lampiran dengan ekstensi/ukuran valid vs tidak valid, serta validasi waktu masa lalu | File `.pdf` (< 5 MB) vs `.exe` atau ukuran > 5 MB; atau `tgl_mulai` kemarin | File `.pdf/.docx/.jpg/.png` <= 5 MB tersimpan di `/public/uploads/`; format salah/ukuran > 5 MB atau tanggal masa lalu ditolak HTTP `400` | File valid berhasil diunggah ke `/public/uploads/`; file tidak valid & tanggal lampau ditolak dengan pesan error jelas | Lulus |
| 8 | **Persetujuan & Penolakan Admin** | Admin Sarana menyetujui pengajuan dan menolak pengajuan lain (tanpa vs dengan catatan) | Klik *Setujui* pada transaksi `Menunggu`; klik *Tolak* tanpa `catatan_admin` lalu dengan `catatan_admin` | Status berubah menjadi `Disetujui`; penolakan tanpa catatan ditolak validasi (`400`), penolakan dengan catatan mengubah status jadi `Ditolak` | Persetujuan mengubah status jadi `Disetujui` & muncul di Kalender; penolakan wajib mengisi `catatan_admin` | Lulus |
| 9 | **Pencatatan Pengembalian Barang** | Admin Sarana mencatat pengembalian barang kondisi `baik` dan kondisi `rusak` | `tgl_kembali`, `kondisi_kembali = rusak`, `catatan`, centang opsi perbarui kondisi aset | Rekaman tersimpan di tabel `pengembalian` (1:1), status transaksi menjadi `Selesai`, dan kondisi aset diperbarui bila dicentang | Pengembalian tersimpan, status transaksi berubah `Selesai`, dan peringatan kerusakan berfungsi | Lulus |
| 10 | **Auto-Complete Booking Ruangan** | Booking ruangan berstatus `Disetujui` yang waktu selesainya telah lewat | Transaksi `booking` dengan `tgl_selesai + jam_selesai <= waktu sekarang` | Sistem otomatis memperbarui status booking ruangan tersebut menjadi `Selesai` | Status booking masa lalu otomatis diperbarui menjadi `Selesai` | Lulus |
| 11 | **Kalender Jadwal Interaktif** | Menampilkan jadwal berstatus `Disetujui` dalam mode Bulan, Minggu, dan Hari | Buka `/kalender` dan ubah mode tampilan *Bulan* -> *Minggu* -> *Hari* | Hanya transaksi berstatus `Disetujui` yang tampil; detail peminjam & keperluan terbuka saat item diklik | Kalender menampilkan event `Disetujui` di ketiga mode tampilan beserta dialog detail | Lulus |
| 12 | **Panel Admin CRUD Master Data** | Admin melakukan tambah, ubah, dan hapus pada Gedung, Kategori, Aset, Jadwal Kuliah, dan Pengguna | Tambah/edit/hapus data melalui `/admin` | Perubahan tersimpan di SQLite dan langsung tampil pada Katalog serta form pengajuan | Seluruh endpoint `/api/admin/*` berfungsi dan menyinkronkan database | Lulus |
| 13 | **Laporan, Grafik, Export CSV & Print PDF** | Pimpinan/Admin memfilter laporan, melihat grafik Recharts, mengekspor CSV, dan mencetak PDF | Filter periode/gedung pada `/laporan`, klik *Export CSV* dan *Cetak Laporan (PDF)* | KPI & grafik Recharts terupdate sesuai filter; file `.csv` terunduh dan mode cetak menyembunyikan navbar | Grafik Recharts, KPI, unduhan CSV UTF-8, dan layout cetak PDF berjalan baik | Lulus |
| 14 | **Kontrol Hak Akses (RBAC)** | Uji akses antar role (`peminjam`, `admin_sarana`, `pimpinan`) di UI & API | `peminjam` akses `/admin` & `/laporan`; `pimpinan` POST `/api/transaksi` atau akses `/admin` | Middleware mengarahkan ke `/dashboard?forbidden=1` dan API route mengembalikan HTTP `403 Forbidden` | Pembatasan halaman & API route berjalan ketat sesuai matriks role | Lulus |

---

## 3. Hasil Eksekusi Automated Test (Vitest)

Pengujian otomatis dijalankan menggunakan **Vitest** (`npm test`) terhadap 3 berkas pengujian (`tests/scheduling.test.ts`, `tests/workflow-rbac.test.ts`, dan `tests/integration-db.test.ts`):

- **`tests/scheduling.test.ts` (8 pengujian):**
  - Deteksi hari Indonesia (`Senin`–`Minggu`) dan fungsi irisan waktu `isTimeOverlap`.
  - Penolakan booking ruangan yang bentrok dengan `jadwal_kuliah` pada hari yang sama.
  - Penolakan booking ruangan yang bentrok dengan transaksi `Menunggu`/`Disetujui` serta izin booking bila transaksi sebelumnya berstatus `Ditolak`.
  - Perhitungan 14 slot operasional (`07:00`–`21:00`) pada `computeRoomSlots`.
  - Perhitungan sisa stok barang pada rentang waktu beririsan dan penolakan aset berstatus `Rusak`/`Tidak Tersedia`.
- **`tests/workflow-rbac.test.ts` (10 pengujian):**
  - Validasi transisi status `Menunggu -> Disetujui`, `Menunggu -> Ditolak` (wajib `catatan_admin`), aturan penyelesaian peminjaman barang wajib via `pengembalian`, serta penolakan mutasi status final (`Ditolak`/`Selesai`).
  - Matriks RBAC halaman & aksi untuk `peminjam`, `admin_sarana`, dan `pimpinan`.
  - Validasi Zod untuk urutan waktu, tanggal masa lalu, ekstensi upload file, dan batas ukuran 5 MB.
- **`tests/integration-db.test.ts` (2 pengujian):**
  - Verifikasi query Prisma ke SQLite untuk deteksi bentrok jadwal kuliah *Ruang Kelas K-201*.
  - Verifikasi fungsi `autoCompletePastRoomBookings` dan pengecekan stok barang langsung dari database.

**Ringkasan Eksekusi Terakhir (`npm test`):**
- Test Files: **3 passed (3)**
- Total Tests: **20 passed (20)**
- Status: **100% Lulus**
