import {
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  FileUp,
  PackageCheck,
  Search,
  ShieldAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ROOM_STEPS = [
  {
    step: "01",
    title: "Pilih Ruangan & Cek Slot Kosong",
    desc: "Buka menu Booking Ruangan atau Detail Ruangan, pilih tanggal kegiatan. Sistem otomatis menampilkan jadwal kuliah rutin dan booking aktif sehingga slot kosong terlihat jelas.",
    icon: Search,
  },
  {
    step: "02",
    title: "Isi Form & Unggah Surat Permohonan",
    desc: "Klik slot kosong atau buka Formulir Ajukan. Lengkapi waktu kegiatan, keperluan, serta unggah surat permohonan resmi (PDF/DOCX/JPG/PNG maksimal 5 MB).",
    icon: FileUp,
  },
  {
    step: "03",
    title: "Validasi Bentrok Otomatis",
    desc: "Saat pengajuan dikirim, server mengecek irisan jadwal kuliah dan transaksi lain. Jika aman, pengajuan tercatat dengan status Menunggu.",
    icon: ShieldAlert,
  },
  {
    step: "04",
    title: "Persetujuan Admin & Kalender Jadwal",
    desc: "Petugas Sarpras memverifikasi surat dan menyetujui pengajuan. Ruangan otomatis muncul pada Kalender Jadwal dan status menjadi Selesai setelah acara berakhir.",
    icon: CalendarCheck,
  },
];

const ITEM_STEPS = [
  {
    step: "01",
    title: "Cari Barang & Periksa Sisa Stok",
    desc: "Pilih barang inventaris seperti proyektor, kamera DSLR, atau sound system pada menu Peminjaman Barang. Periksa jumlah unit yang tersedia pada rentang tanggal kegiatan.",
    icon: Search,
  },
  {
    step: "02",
    title: "Ajukan Jumlah Unit & Surat",
    desc: "Isi jumlah unit yang dipinjam, tanggal/jam ambil dan kembali, serta unggah surat permohonan. Sistem memvalidasi sisa stok secara real-time.",
    icon: ClipboardCheck,
  },
  {
    step: "03",
    title: "Verifikasi & Pengambilan Unit",
    desc: "Setelah disetujui Admin Sarana, peminjam dapat mengambil barang sesuai jadwal di loket Sarpras FST dengan status Disetujui.",
    icon: CheckCircle2,
  },
  {
    step: "04",
    title: "Pencatatan Pengembalian Barang",
    desc: "Setelah kegiatan selesai, Admin Sarana memeriksa kondisi barang (Baik/Rusak) melalui form pengembalian sehingga status transaksi resmi menjadi Selesai.",
    icon: PackageCheck,
  },
];

export default function CaraKerjaPage() {
  return (
    <div className="space-y-12 font-hanken">
      <div className="mx-auto max-w-3xl text-center">
        <Badge variant="blue">Panduan Layanan &amp; SOP</Badge>
        <h1 className="font-manrope mt-3 text-3xl font-extrabold tracking-tight text-[#131B2E] sm:text-4xl">
          Cara Kerja SaintekSpace
        </h1>
        <p className="mt-3 text-base text-[#444653]">
          Alur terstruktur untuk memastikan proses booking ruangan dan peminjaman
          barang di Fakultas Sains dan Teknologi UIN Walisongo berjalan cepat,
          transparan, dan bebas bentrok.
        </p>
      </div>

      {/* Booking Ruangan */}
      <section>
        <div className="mb-6 flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#00288E] text-sm font-bold text-white">
            A
          </span>
          <h2 className="font-manrope text-xl font-bold text-[#131B2E] sm:text-2xl">
            Alur Booking Ruangan
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {ROOM_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="border-t-4 border-t-[#00288E]">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#F2F3FF] text-[#00288E]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-manrope text-2xl font-black text-[#DAE2FD]">
                      {item.step}
                    </span>
                  </div>
                  <CardTitle className="mt-3 text-base">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-[#444653]">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Peminjaman Barang */}
      <section>
        <div className="mb-6 flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#2563EB] text-sm font-bold text-white">
            B
          </span>
          <h2 className="font-manrope text-xl font-bold text-[#131B2E] sm:text-2xl">
            Alur Peminjaman Barang
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {ITEM_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="border-t-4 border-t-[#2563EB]">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#F2F3FF] text-[#2563EB]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-manrope text-2xl font-black text-[#DAE2FD]">
                      {item.step}
                    </span>
                  </div>
                  <CardTitle className="mt-3 text-base">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-[#444653]">
                    {item.desc}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
