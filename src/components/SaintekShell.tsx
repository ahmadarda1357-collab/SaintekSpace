"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CalendarDays,
  FileBarChart2,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import type { SessionPayload } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface SaintekShellProps {
  user: SessionPayload;
  children: React.ReactNode;
}

function SaintekShellInner({ user, children }: SaintekShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const urlQuery = searchParams.get("q") || "";
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState(urlQuery);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const tabParam = searchParams.get("tab");
  const jenisParam = searchParams.get("jenis");

  const isAdmin = user.role === "admin_sarana";
  const roleSubtitle = isAdmin ? "Admin Sarana FST" : "Mahasiswa Aktif";

  // Sinkronkan input pencarian header dengan URL ?q=...
  React.useEffect(() => {
    setSearchQuery(urlQuery);
  }, [urlQuery]);

  // Saat berada di /katalog, ketikan di kotak pencarian header langsung memfilter URL ?q=...
  function handleSearchChange(val: string) {
    setSearchQuery(val);
    if (pathname === "/katalog") {
      const nextParams = new URLSearchParams(searchParams.toString());
      if (val.trim()) {
        nextParams.set("q", val);
      } else {
        nextParams.delete("q");
      }
      const qs = nextParams.toString();
      router.replace(qs ? `/katalog?${qs}` : "/katalog");
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(
      trimmed
        ? `/katalog?tab=semua&q=${encodeURIComponent(trimmed)}`
        : "/katalog"
    );
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const isDashboardActive = pathname === "/dashboard";
  const isBookingActive =
    (pathname === "/katalog" && tabParam !== "barang") ||
    pathname.startsWith("/aset/") ||
    (pathname === "/ajukan" && jenisParam !== "peminjaman");
  const isBarangActive =
    (pathname === "/katalog" && tabParam === "barang") ||
    (pathname === "/ajukan" && jenisParam === "peminjaman");
  const isRiwayatActive = pathname === "/riwayat";
  const isProfilActive = pathname === "/profil";
  const isKalenderActive = pathname === "/kalender";
  const isAdminActive = pathname === "/admin";
  const isLaporanActive = pathname === "/laporan";

  const navItemClass = (active: boolean) =>
    cn(
      "flex items-center gap-4 rounded-[8px] px-4 py-2 text-[13px] font-semibold leading-[18px] tracking-[0.13px] transition-colors",
      active
        ? "bg-[#00288E] text-white font-medium"
        : "text-[#444653] hover:bg-[#F2F3FF] hover:text-[#00288E]"
    );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-6">
          <Link
            href={isAdmin ? "/admin" : "/dashboard"}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#00288E] shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
              <img
                src="/figma/dash-brand-cube.svg"
                alt=""
                width={20}
                height={24}
                className="h-5 w-5"
              />
            </div>
            <div>
              <span className="font-manrope block text-[16px] font-semibold leading-[24px] tracking-[-0.4px] text-[#00288E]">
                SaintekSpace
              </span>
              <span className="font-hanken block text-[11px] font-semibold leading-[16px] tracking-[0.33px] text-[#444653]">
                FST UIN Walisongo
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 lg:hidden cursor-pointer"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Menu Utama */}
        <div className="px-6 pb-1.5 pt-5">
          <p className="font-hanken text-[11px] font-semibold uppercase leading-[16px] tracking-[0.55px] text-[#444653]">
            {isAdmin ? "Menu Admin Sarpras" : "Menu Utama"}
          </p>
        </div>

        {isAdmin ? (
          /* Sidebar khusus Admin Sarana: HANYA 4 menu */
          <nav className="font-hanken flex flex-col gap-1 px-2">
            <Link
              href="/admin"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(isAdminActive)}
            >
              <ShieldCheck className="h-5 w-5 shrink-0" />
              <span>Panel Admin Sarana</span>
            </Link>

            <Link
              href="/kalender"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(isKalenderActive)}
            >
              <CalendarDays className="h-5 w-5 shrink-0" />
              <span>Kalender Jadwal</span>
            </Link>

            <Link
              href="/laporan"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(isLaporanActive)}
            >
              <FileBarChart2 className="h-5 w-5 shrink-0" />
              <span>Laporan &amp; Rekap</span>
            </Link>

            <Link
              href="/profil"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(isProfilActive)}
            >
              <UserCheck className="h-5 w-5 shrink-0" />
              <span>Profil</span>
            </Link>
          </nav>
        ) : (
          /* Sidebar Peminjam */
          <nav className="font-hanken flex flex-col gap-1 px-2">
            <Link
              href="/dashboard"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(isDashboardActive)}
            >
              <img
                src="/figma/dash-nav-dashboard.svg"
                alt=""
                width={20}
                height={24}
                className={cn(
                  "h-5 w-5",
                  !isDashboardActive && "invert-[0.25] opacity-80"
                )}
              />
              <span>Dashboard</span>
            </Link>

            <Link
              href="/katalog?tab=ruangan"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(isBookingActive)}
            >
              <img
                src="/figma/dash-nav-booking.svg"
                alt=""
                width={20}
                height={24}
                className={cn(
                  "h-5 w-5",
                  isBookingActive && "brightness-0 invert"
                )}
              />
              <span>Booking Ruangan</span>
            </Link>

            <Link
              href="/katalog?tab=barang"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(isBarangActive)}
            >
              <img
                src="/figma/dash-nav-barang.svg"
                alt=""
                width={20}
                height={24}
                className={cn(
                  "h-5 w-5",
                  isBarangActive && "brightness-0 invert"
                )}
              />
              <span>Peminjaman Barang</span>
            </Link>

            <Link
              href="/riwayat"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(isRiwayatActive)}
            >
              <img
                src="/figma/dash-nav-riwayat.svg"
                alt=""
                width={20}
                height={24}
                className={cn(
                  "h-5 w-5",
                  isRiwayatActive && "brightness-0 invert"
                )}
              />
              <span>Riwayat</span>
            </Link>

            <Link
              href="/profil"
              onClick={() => setSidebarOpen(false)}
              className={navItemClass(isProfilActive)}
            >
              <img
                src="/figma/dash-nav-profil.svg"
                alt=""
                width={20}
                height={24}
                className={cn(
                  "h-5 w-5",
                  isProfilActive && "brightness-0 invert"
                )}
              />
              <span>Profil</span>
            </Link>

            <div className="my-2 border-t border-slate-100 pt-2">
              <p className="px-4 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.55px] text-[#757684]">
                Akses Lainnya
              </p>
              <Link
                href="/ajukan"
                onClick={() => setSidebarOpen(false)}
                className={navItemClass(pathname === "/ajukan" && !jenisParam)}
              >
                <PlusCircle className="h-4 w-4 shrink-0" />
                <span>Formulir Ajukan</span>
              </Link>
              <Link
                href="/kalender"
                onClick={() => setSidebarOpen(false)}
                className={navItemClass(isKalenderActive)}
              >
                <CalendarDays className="h-4 w-4 shrink-0" />
                <span>Kalender Jadwal</span>
              </Link>
            </div>
          </nav>
        )}
      </div>

      {/* Bottom Help Card */}
      <div className="p-6">
        <Link
          href="/cara-kerja"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center justify-between rounded-[8px] bg-[#F2F3FF] p-4 shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition-colors hover:bg-[#EAEDFF]"
        >
          <div>
            <p className="font-hanken text-[11px] font-semibold leading-[16px] tracking-[0.33px] text-[#444653]">
              Pusat Bantuan
            </p>
            <p className="font-hanken text-[12px] leading-[18px] text-[#131B2E]">
              Layanan FST Lab
            </p>
          </div>
          <img
            src="/figma/dash-help.svg"
            alt=""
            width={20}
            height={24}
            className="h-5 w-5"
          />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="font-hanken min-h-screen bg-[#FAF8FF] text-[#131B2E]">
      {/* Fixed Left Sidebar (Desktop) */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-[256px] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full w-[256px]">{sidebarContent}</div>
        </div>
      )}

      {/* Main Wrapper */}
      <div className="lg:pl-[256px] print:pl-0">
        {/* Top Header */}
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-4 bg-[#FAF8FF]/85 px-4 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-[12px] sm:px-8">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#444653] hover:bg-[#F2F3FF] lg:hidden cursor-pointer"
              aria-label="Buka menu navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>

            {!isAdmin ? (
              <form
                onSubmit={handleSearchSubmit}
                className="flex w-full max-w-[384px] items-center gap-2 rounded-[8px] bg-[#F2F3FF] px-4 py-1.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)]"
              >
                <img
                  src="/figma/dash-search.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="h-5 w-5 shrink-0"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Cari ruangan, barang, atau gedung..."
                  className="w-full bg-transparent text-[12px] text-[#131B2E] placeholder:text-[#757684] focus:outline-none"
                />
              </form>
            ) : (
              <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#444653]">
                <span className="h-2 w-2 rounded-full bg-[#006C49]" />
                <span>Mode Petugas Sarana &amp; Prasarana FST</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              href={isAdmin ? "/admin" : "/riwayat"}
              className="relative flex h-9 w-8 items-center justify-center rounded-lg hover:bg-[#F2F3FF]"
              title={isAdmin ? "Antrean Persetujuan Admin" : "Lihat Aktivitas & Riwayat"}
            >
              <img
                src="/figma/dash-bell.svg"
                alt=""
                width={20}
                height={22}
                className="h-5 w-5"
              />
              <span className="absolute right-1 top-1.5 h-2 w-2 rounded-full bg-[#006C49]" />
            </Link>

            <div className="flex items-center gap-3 pl-1">
              <Link href="/profil" className="hidden text-right sm:block group">
                <p className="text-[13px] font-semibold leading-[18px] tracking-[0.13px] text-[#131B2E] group-hover:text-[#00288E]">
                  {user.nama}
                </p>
                <div className="flex items-center justify-end gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#006C49]" />
                  <span className="text-[11px] font-semibold leading-[16px] tracking-[0.33px] text-[#444653]">
                    {roleSubtitle}
                  </span>
                </div>
              </Link>

              <Link
                href="/profil"
                className="flex h-8 w-8 items-center justify-center rounded-[12px] bg-[#00288E]"
                title="Profil Pengguna"
              >
                <img
                  src="/figma/dash-avatar-user.svg"
                  alt=""
                  width={18}
                  height={20}
                  className="h-4 w-4"
                />
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title="Keluar"
                className="inline-flex items-center gap-1 rounded-[8px] border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#444653] hover:bg-[#F2F3FF] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Keluar</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}

export function SaintekShell({ user, children }: SaintekShellProps) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8FF] p-8 text-sm text-[#444653]">
          Memuat antarmuka SaintekSpace...
        </div>
      }
    >
      <SaintekShellInner user={user}>{children}</SaintekShellInner>
    </React.Suspense>
  );
}
