import { Award, BookOpen, Building2, GraduationCap, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const TIM_PENGEMBANG = [
  {
    nama: "Haikal Bagus Aditya",
    nim: "25080960005",
    inisial: "HB",
  },
  {
    nama: "Ervian Sandy Kurniawan",
    nim: "25080960013",
    inisial: "ES",
  },
  {
    nama: "Adilia Husna Ra'idah",
    nim: "25080960020",
    inisial: "AH",
  },
  {
    nama: "Ahmad Arsyadal Haq",
    nim: "25080960028",
    inisial: "AA",
  },
  {
    nama: "Nabila Anggun Pratiwi",
    nim: "25080960036",
    inisial: "NA",
  },
];

export default function TentangKamiPage() {
  return (
    <div className="space-y-12 font-hanken">
      <div className="mx-auto max-w-3xl text-center">
        <Badge variant="blue">Final Project Sistem Informasi Manajemen</Badge>
        <h1 className="font-manrope mt-3 text-3xl font-extrabold tracking-tight text-[#131B2E] sm:text-4xl">
          Tentang SaintekSpace
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#444653]">
          <strong>SaintekSpace</strong> dikembangkan untuk mendukung tata kelola
          peminjaman barang inventaris dan booking ruangan secara terpusat di
          lingkungan Fakultas Sains dan Teknologi (FST) UIN Walisongo Semarang.
        </p>
      </div>

      {/* Info Akademik */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card className="border-l-4 border-l-[#00288E]">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Building2 className="h-5 w-5 text-[#00288E]" />
              <CardTitle className="text-base">Institusi</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-sm text-[#444653]">
            Program Studi Teknologi Informasi, Fakultas Sains dan Teknologi (FST),
            UIN Walisongo Semarang.
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-[#2563EB]">
          <CardHeader>
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 text-[#2563EB]" />
              <CardTitle className="text-base">Mata Kuliah</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-sm text-[#444653]">
            Sistem Informasi Manajemen — Kelompok 5 (Implementasi Aplikasi Web
            Full-Stack &amp; Basis Data Relasional).
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-[#006C49]">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Award className="h-5 w-5 text-[#006C49]" />
              <CardTitle className="text-base">Dosen Pengampu</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="text-sm font-semibold text-[#131B2E]">
            Pak Syaiful Bakhri, M.SI
          </CardContent>
        </Card>
      </div>

      {/* Tim Pengembang Kelompok 5 */}
      <section>
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#EAEDFF] text-[#00288E]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-manrope text-2xl font-bold text-[#131B2E]">
              Tim Pengembang — Kelompok 5
            </h2>
            <p className="text-sm text-[#444653]">
              Mahasiswa Prodi Teknologi Informasi FST UIN Walisongo Semarang
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TIM_PENGEMBANG.map((anggota) => (
            <Card
              key={anggota.nim}
              className="hover:border-[#2563EB]/40 transition-colors"
            >
              <CardContent className="flex items-center gap-4 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#00288E] text-sm font-bold text-white shadow-xs">
                  {anggota.inisial}
                </div>
                <div>
                  <h3 className="font-manrope text-base font-bold text-[#131B2E]">
                    {anggota.nama}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-[#00288E]">
                    <GraduationCap className="h-4 w-4" />
                    NIM: {anggota.nim}
                  </p>
                  <p className="text-xs text-[#757684]">
                    Prodi Teknologi Informasi
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
