import Link from "next/link";
import { Building2, Camera, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { autoCompletePastRoomBookings } from "@/lib/workflow";
import { getJakartaNow } from "@/lib/utils";
import { combineDateTime, isTimeOverlap } from "@/lib/scheduling";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getSessionUser();
  await autoCompletePastRoomBookings(prisma);
  const { dateStr, timeStr } = getJakartaNow();
  const nowFull = combineDateTime(dateStr, timeStr);

  const [asets, activeTx] = await Promise.all([
    prisma.aset.findMany({
      include: { kategori: true },
    }),
    prisma.transaksi.findMany({
      where: { status: "Disetujui" },
      select: {
        id_aset: true,
        tgl_mulai: true,
        jam_mulai: true,
        tgl_selesai: true,
        jam_selesai: true,
        jumlah: true,
      },
    }),
  ]);

  const ruanganList = asets.filter(
    (a) => a.kategori.nama_kategori.toLowerCase() === "ruangan"
  );
  const barangList = asets.filter(
    (a) => a.kategori.nama_kategori.toLowerCase() === "barang"
  );

  const ruanganTersedia = ruanganList.filter((r) => {
    if (r.status !== "Tersedia" || r.kondisi === "Rusak") return false;
    const dipakai = activeTx.some(
      (tx) =>
        tx.id_aset === r.id_aset &&
        isTimeOverlap(
          nowFull,
          combineDateTime(dateStr, "23:59"),
          combineDateTime(tx.tgl_mulai, tx.jam_mulai),
          combineDateTime(tx.tgl_selesai, tx.jam_selesai)
        )
    );
    return !dipakai;
  }).length;

  const totalStokBarangSiap = barangList.reduce((acc, b) => {
    if (b.status !== "Tersedia" || b.kondisi === "Rusak") return acc;
    const terpakai = activeTx
      .filter(
        (tx) =>
          tx.id_aset === b.id_aset &&
          isTimeOverlap(
            nowFull,
            combineDateTime(dateStr, "23:59"),
            combineDateTime(tx.tgl_mulai, tx.jam_mulai),
            combineDateTime(tx.tgl_selesai, tx.jam_selesai)
          )
      )
      .reduce((s, t) => s + t.jumlah, 0);
    return acc + Math.max(0, b.kapasitas_jumlah - terpakai);
  }, 0);

  const loggedInHome =
    user?.role === "admin_sarana" ? "/admin" : user ? "/dashboard" : "/login";

  return (
    <div
      className="font-jakarta relative min-h-screen flex flex-col justify-between overflow-hidden text-white"
      style={{
        background:
          "radial-gradient(110% 110% at 15% 45%, #183375 0%, #13275a 22.5%, #0d1b3e 45%, #080f24 100%)",
      }}
    >
      {/* Pola Grid Halus */}
      <div
        className="pointer-events-none absolute inset-0 bg-navy-grid opacity-80"
        aria-hidden="true"
      />

      {/* Ambient background glow */}
      <div
        className="pointer-events-none absolute -left-36 top-32 h-[540px] w-[540px] rounded-full blur-[32px]"
        style={{
          background:
            "radial-gradient(circle, rgba(37, 99, 235, 0.28) 0%, rgba(37, 99, 235, 0) 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-12 h-[420px] w-[420px] rounded-full blur-[40px]"
        style={{
          background:
            "radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, rgba(56, 189, 248, 0) 70%)",
        }}
        aria-hidden="true"
      />

      {/* MainHeader */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 py-5 sm:px-10 lg:px-16">
        <Link href="/" className="flex items-center gap-3.5">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-[8px] shadow-[0_10px_15px_-3px_rgba(59,130,246,0.3),0_4px_6px_-4px_rgba(59,130,246,0.3)]"
            style={{
              backgroundImage:
                "linear-gradient(42.51deg, rgb(37, 99, 235) 0%, rgb(34, 211, 238) 100%)",
            }}
          >
            <img
              src="/figma/home-logo-cube.svg"
              alt="Ikon SaintekSpace"
              width={21}
              height={21}
              className="h-[21px] w-[21px]"
            />
          </div>
          <span className="text-2xl sm:text-[30px] font-extrabold tracking-[-0.75px] leading-[36px]">
            <span className="text-white">Saintek</span>
            <span className="text-[#60A5FA]">Space</span>
          </span>
        </Link>

        <div className="flex items-center gap-5 sm:gap-10">
          <nav className="hidden md:flex items-center gap-10 text-sm font-medium tracking-[0.35px]">
            <Link
              href="/"
              className="border-b-2 border-[#60A5FA] py-1 text-white"
            >
              Beranda
            </Link>
            <Link
              href="/katalog"
              className="py-1 text-[#CBD5E1] transition-colors hover:text-white"
            >
              Fitur
            </Link>
            <Link
              href="/tentang-kami"
              className="py-1 text-[#CBD5E1] transition-colors hover:text-white"
            >
              Tentang
            </Link>
          </nav>

          <Link
            href={loggedInHome}
            className="inline-flex h-[44px] sm:h-[48px] items-center justify-center rounded-full bg-white px-7 sm:px-8 text-sm font-semibold text-[#1E3A8A] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)] transition-colors hover:bg-slate-100"
          >
            {user ? (user.role === "admin_sarana" ? "Panel Admin" : "Dashboard") : "Masuk"}
          </Link>
        </div>
      </header>

      {/* HeroSection */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-6 py-12 sm:px-10 lg:px-16">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Text & 2 Focused CTAs */}
          <div className="lg:col-span-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#60A5FA]/30 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-[#93C5FD] backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#60A5FA]" />
              <span>Sistem Informasi Manajemen Fasilitas Kampus</span>
            </div>

            <h1 className="text-5xl font-extrabold tracking-[-1.5px] sm:text-7xl xl:text-[92px] xl:leading-[1.02]">
              <span className="text-white">Saintek</span>
              <span className="text-[#60A5FA]">Space</span>
            </h1>

            <h2 className="mt-5 max-w-2xl text-2xl font-bold leading-snug text-white sm:text-3xl lg:text-[36px] lg:leading-[1.22]">
              Sistem Informasi Peminjaman Barang dan Booking Ruangan
            </h2>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#CBD5E1] sm:text-xl">
              Satu platform untuk memudahkan peminjaman barang dan booking
              ruangan di lingkungan Fakultas Saintek.
            </p>

            <p className="mt-5 text-base font-normal text-white sm:text-xl">
              Fakultas Sains dan Teknologi UIN Walisongo Semarang
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href={loggedInHome}
                className="inline-flex min-w-[200px] sm:min-w-[220px] items-center justify-center rounded-full bg-[#2563EB] px-8 py-4 sm:py-5 text-base font-semibold text-white shadow-[0_10px_15px_-3px_rgba(37,99,235,0.35),0_4px_6px_-4px_rgba(37,99,235,0.35)] transition-colors hover:bg-[#1D4ED8]"
              >
                Masuk
              </Link>
              <Link
                href="/cara-kerja"
                className="inline-flex min-w-[200px] sm:min-w-[230px] items-center justify-center rounded-full border border-[#94A3B8]/60 px-8 py-4 sm:py-5 text-base font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
              >
                Pelajari Lebih Lanjut
              </Link>
            </div>
          </div>

          {/* Right: 3 Glassmorphism Floating Status Cards */}
          <div className="lg:col-span-5 flex flex-col gap-5 relative">
            {/* Card 1 */}
            <div className="animate-float-1 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.3)] sm:ml-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#2563EB]/30 border border-[#60A5FA]/30 text-[#93C5FD]">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Ruang Kelas &amp; Lab
                    </h3>
                    <p className="mt-0.5 text-sm text-[#CBD5E1]">
                      Jadwal kuliah otomatis terbaca
                    </p>
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 border border-emerald-400/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {ruanganTersedia}/{ruanganList.length} Siap
                </span>
              </div>
            </div>

            {/* Card 2 */}
            <div className="animate-float-2 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.3)] sm:mr-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 border border-cyan-400/30 text-cyan-300">
                    <Camera className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Kamera &amp; Barang
                    </h3>
                    <p className="mt-0.5 text-sm text-[#CBD5E1]">
                      Cek stok &amp; periode peminjaman
                    </p>
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#60A5FA]/20 px-2.5 py-1 text-[11px] font-semibold text-[#93C5FD] border border-[#60A5FA]/30">
                  {totalStokBarangSiap} Unit
                </span>
              </div>
            </div>

            {/* Card 3 */}
            <div className="animate-float-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.3)] sm:ml-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Persetujuan Cepat
                    </h3>
                    <p className="mt-0.5 text-sm text-[#CBD5E1]">
                      Status real-time &amp; anti bentrok
                    </p>
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Live
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-6 py-6 text-sm font-bold tracking-[-0.45px] text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-16 sm:text-base">
        <p>
          © 2026 Fakultas Sains dan Teknologi UIN Walisongo Semarang. All rights
          reserved.
        </p>
        <div className="flex items-center gap-8">
          <Link href="/cara-kerja" className="transition-colors hover:text-white">
            Bantuan
          </Link>
          <Link
            href="/cara-kerja"
            className="underline decoration-solid underline-offset-4 transition-colors hover:text-white"
          >
            Panduan Layanan
          </Link>
          <Link href="/tentang-kami" className="transition-colors hover:text-white">
            Kontak
          </Link>
        </div>
      </footer>
    </div>
  );
}
