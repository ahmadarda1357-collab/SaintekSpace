-- ============================================================================
-- Saintek Space - Skema Database Relasional (7 Tabel Inti)
-- Fakultas Sains dan Teknologi (FST) UIN Walisongo Semarang
-- Kompatibel dengan MySQL / PostgreSQL / SQLite (sesuaikan tipe ENUM bila perlu)
-- ============================================================================

CREATE TABLE users (
    id_user INTEGER PRIMARY KEY AUTOINCREMENT, -- MySQL: INT AUTO_INCREMENT, Postgres: SERIAL
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'peminjam' CHECK (role IN ('peminjam', 'admin_sarana')),
    program_studi VARCHAR(100) NOT NULL,
    no_hp VARCHAR(20) NOT NULL
);

CREATE TABLE gedung (
    id_gedung INTEGER PRIMARY KEY AUTOINCREMENT,
    nama_gedung VARCHAR(100) NOT NULL,
    lokasi VARCHAR(150) NOT NULL
);

CREATE TABLE kategori (
    id_kategori INTEGER PRIMARY KEY AUTOINCREMENT,
    nama_kategori VARCHAR(50) NOT NULL UNIQUE -- Nilai: 'Ruangan', 'Barang'
);

CREATE TABLE aset (
    id_aset INTEGER PRIMARY KEY AUTOINCREMENT,
    id_gedung INTEGER NOT NULL,
    id_kategori INTEGER NOT NULL,
    nama_aset VARCHAR(150) NOT NULL,
    kapasitas_jumlah INTEGER NOT NULL, -- Kapasitas kursi (ruangan) atau stok unit (barang)
    kondisi VARCHAR(50) NOT NULL DEFAULT 'Baik', -- 'Baik', 'Perlu Perawatan', 'Rusak'
    status VARCHAR(30) NOT NULL DEFAULT 'Tersedia', -- 'Tersedia', 'Dipinjam', 'Tidak Tersedia'
    gambar VARCHAR(255) NULL, -- Path atau URL gambar aset
    CONSTRAINT fk_aset_gedung FOREIGN KEY (id_gedung) REFERENCES gedung (id_gedung) ON DELETE CASCADE,
    CONSTRAINT fk_aset_kategori FOREIGN KEY (id_kategori) REFERENCES kategori (id_kategori) ON DELETE RESTRICT
);

CREATE TABLE jadwal_kuliah (
    id_jadwal INTEGER PRIMARY KEY AUTOINCREMENT,
    id_aset INTEGER NOT NULL,
    hari VARCHAR(10) NOT NULL, -- 'Senin' s.d. 'Sabtu'
    jam_mulai VARCHAR(5) NOT NULL, -- Format HH:mm (TIME)
    jam_selesai VARCHAR(5) NOT NULL, -- Format HH:mm (TIME)
    mata_kuliah VARCHAR(150) NULL,
    CONSTRAINT fk_jadwal_aset FOREIGN KEY (id_aset) REFERENCES aset (id_aset) ON DELETE CASCADE
);

CREATE TABLE transaksi (
    id_transaksi INTEGER PRIMARY KEY AUTOINCREMENT,
    id_user INTEGER NOT NULL,
    id_aset INTEGER NOT NULL,
    jenis VARCHAR(20) NOT NULL CHECK (jenis IN ('booking', 'peminjaman')),
    tgl_mulai DATE NOT NULL,
    jam_mulai VARCHAR(5) NOT NULL, -- TIME (HH:mm)
    tgl_selesai DATE NOT NULL,
    jam_selesai VARCHAR(5) NOT NULL, -- TIME (HH:mm)
    jumlah INTEGER NOT NULL DEFAULT 1,
    keperluan TEXT NOT NULL,
    lampiran VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Menunggu' CHECK (status IN ('Menunggu', 'Disetujui', 'Ditolak', 'Selesai')),
    catatan_admin TEXT NULL,
    CONSTRAINT fk_transaksi_user FOREIGN KEY (id_user) REFERENCES users (id_user) ON DELETE CASCADE,
    CONSTRAINT fk_transaksi_aset FOREIGN KEY (id_aset) REFERENCES aset (id_aset) ON DELETE CASCADE
);

CREATE TABLE pengembalian (
    id_pengembalian INTEGER PRIMARY KEY AUTOINCREMENT,
    id_transaksi INTEGER NOT NULL UNIQUE, -- Relasi 1:1 dengan transaksi
    tgl_kembali DATE NOT NULL,
    kondisi_kembali VARCHAR(10) NOT NULL CHECK (kondisi_kembali IN ('baik', 'rusak')),
    catatan TEXT NULL,
    CONSTRAINT fk_pengembalian_transaksi FOREIGN KEY (id_transaksi) REFERENCES transaksi (id_transaksi) ON DELETE CASCADE
);
