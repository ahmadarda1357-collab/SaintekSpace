"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  LogOut,
  Menu,
  Package,
  X,
} from "lucide-react";
import type { SessionPayload } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/rbac";
import { formatTanggalId } from "@/lib/utils";
import { Dialog } from "./ui/dialog";

export interface DashboardTransaksiItem {
  id_transaksi: number;
  id_aset: number;
  jenis: "booking" | "peminjaman";
  tgl_mulai: string;
  jam_mulai: string;
  tgl_selesai: string;
  jam_selesai: string;
  jumlah: number;
  keperluan: string;
  lampiran: string;
  status: "Menunggu" | "Disetujui" | "Ditolak" | "Selesai";
  user: { nama: string; program_studi: string };
  aset: {
    id_aset: number;
    nama_aset: string;
    kapasitas_jumlah: number;
    gedung: { nama_gedung: string };
    kategori: { nama_kategori: string };
  };
}

interface DashboardClientProps {
  user: SessionPayload;
  forbiddenAlert?: boolean;
  stats: {
    activeBookings: number;
    activeLoans: number;
    activeLoanUnits: number;
    totalTransaksi: number;
    approvedCount: number;
    pendingCount: number;
    completedCount: number;
  };
  roomBookings: DashboardTransaksiItem[];
  itemLoans: DashboardTransaksiItem[];
  recentNotifications: DashboardTransaksiItem[];
}

function getItemThumbnail(namaAset: string): string | null {
  const lower = namaAset.toLowerCase();
  if (lower.includes("proyektor")) return "/figma/item-projector.png";
  if (lower.includes("kamera")) return "/figma/item-camera.png";
  return null;
}

function getStatusPillStyle(status: string): {
  bg: string;
  text: string;
  dot: string;
  label: string;
} {
  switch (status) {
    case "Disetujui":
      return {
        bg: "bg-[rgba(108,248,187,0.4)]",
        text: "text-[#00714D]",
        dot: "bg-[#00714D]",
        label: "Disetujui",
      };
    case "Menunggu":
      return {
        bg: "bg-amber-100",
        text: "text-amber-800",
        dot: "bg-amber-600",
        label: "Menunggu",
      };
    case "Ditolak":
      return {
        bg: "bg-red-100",
        text: "text-red-700",
        dot: "bg-red-600",
        label: "Ditolak",
      };
    default:
      return {
        bg: "bg-[#EAEDFF]",
        text: "text-[#00288E]",
        dot: "bg-[#00288E]",
        label: status,
      };
  }
}

export function DashboardClient({
  user,
  forbiddenAlert = false,
  stats,
  roomBookings,
  itemLoans,
  recentNotifications,
}: DashboardClientProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const roleSubtitle = "Mahasiswa Aktif";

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

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(
      trimmed
        ? `/katalog?tab=semua&q=${encodeURIComponent(trimmed)}`
        : "/katalog"
    );
  }

  const bookingQuotaRatio = Math.min(100, Math.round((stats.activeBookings / 3) * 100));
  const loanQuotaRatio = Math.min(100, Math.round((stats.activeLoans / 3) * 100));

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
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
            Menu Utama
          </p>
        </div>

        <nav className="font-hanken flex flex-col gap-1 px-2">
          <Link
            href="/dashboard"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-4 rounded-[8px] bg-[#00288E] px-4 py-2 text-[14px] font-normal leading-[22px] text-white"
          >
            <img
              src="/figma/dash-nav-dashboard.svg"
              alt=""
              width={20}
              height={24}
              className="h-5 w-5"
            />
            <span>Dashboard</span>
          </Link>

          <Link
            href="/katalog?tab=ruangan"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-4 rounded-[8px] px-4 py-2 text-[13px] font-semibold leading-[18px] tracking-[0.13px] text-[#444653] transition-colors hover:bg-[#F2F3FF] hover:text-[#00288E]"
          >
            <img
              src="/figma/dash-nav-booking.svg"
              alt=""
              width={20}
              height={24}
              className="h-5 w-5"
            />
            <span>Booking Ruangan</span>
          </Link>

          <Link
            href="/katalog?tab=barang"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-4 rounded-[8px] px-4 py-2 text-[13px] font-semibold leading-[18px] tracking-[0.13px] text-[#444653] transition-colors hover:bg-[#F2F3FF] hover:text-[#00288E]"
          >
            <img
              src="/figma/dash-nav-barang.svg"
              alt=""
              width={20}
              height={24}
              className="h-5 w-5"
            />
            <span>Peminjaman Barang</span>
          </Link>

          <Link
            href="/riwayat"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-4 rounded-[8px] px-4 py-2 text-[13px] font-semibold leading-[18px] tracking-[0.13px] text-[#444653] transition-colors hover:bg-[#F2F3FF] hover:text-[#00288E]"
          >
            <img
              src="/figma/dash-nav-riwayat.svg"
              alt=""
              width={20}
              height={24}
              className="h-5 w-5"
            />
            <span>Riwayat</span>
          </Link>

          <Link
            href="/profil"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-4 rounded-[8px] px-4 py-2 text-[13px] font-semibold leading-[18px] tracking-[0.13px] text-[#444653] transition-colors hover:bg-[#F2F3FF] hover:text-[#00288E]"
          >
            <img
              src="/figma/dash-nav-profil.svg"
              alt=""
              width={20}
              height={24}
              className="h-5 w-5"
            />
            <span>Profil</span>
          </Link>

          {/* Menu Tambahan Sesuai Role & Katalog */}
          <div className="my-2 border-t border-slate-100 pt-2">
            <p className="px-4 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.55px] text-[#757684]">
              Akses Lainnya
            </p>
            <Link
              href="/katalog"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 rounded-[8px] px-4 py-2 text-[13px] font-semibold text-[#444653] hover:bg-[#F2F3FF] hover:text-[#00288E]"
            >
              <Package className="h-4 w-4 text-[#444653]" />
              <span>Katalog &amp; Slot</span>
            </Link>
            <Link
              href="/kalender"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 rounded-[8px] px-4 py-2 text-[13px] font-semibold text-[#444653] hover:bg-[#F2F3FF] hover:text-[#00288E]"
            >
              <img
                src="/figma/dash-cal-chip.svg"
                alt=""
                width={16}
                height={16}
                className="h-4 w-4"
              />
              <span>Kalender Jadwal</span>
            </Link>
          </div>
        </nav>
      </div>

      {/* Bottom Help Card */}
      <div className="p-6">
        <Link
          href="/cara-kerja"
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
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[256px] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full w-[256px]">{sidebarContent}</div>
        </div>
      )}

      {/* Main Layout Wrapper */}
      <div className="lg:pl-[256px]">
        {/* Top Header Fixed */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 bg-[#FAF8FF]/80 px-4 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-[12px] sm:px-8">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#444653] hover:bg-[#F2F3FF] lg:hidden cursor-pointer"
              aria-label="Buka menu navigasi"
            >
              <Menu className="h-5 w-5" />
            </button>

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
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari ruangan, barang, atau tujuan..."
                className="w-full bg-transparent text-[12px] text-[#131B2E] placeholder:text-[#757684] focus:outline-none"
              />
            </form>
          </div>

          {/* Right Header Controls */}
          <div className="relative flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative flex h-9 w-8 items-center justify-center rounded-lg hover:bg-[#F2F3FF] cursor-pointer"
              aria-label="Notifikasi aktivitas"
            >
              <img
                src="/figma/dash-bell.svg"
                alt=""
                width={20}
                height={22}
                className="h-5 w-5"
              />
              <span className="absolute right-1 top-1.5 h-2 w-2 rounded-full bg-[#006C49]" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 z-40 w-80 rounded-[12px] border border-[#E2E8F0] bg-white p-4 shadow-xl">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#444653]">
                    Aktivitas Terbaru
                  </p>
                  <Link
                    href="/riwayat"
                    className="text-xs font-semibold text-[#00288E] hover:underline"
                    onClick={() => setNotifOpen(false)}
                  >
                    Semua
                  </Link>
                </div>
                {recentNotifications.length === 0 ? (
                  <p className="py-3 text-xs text-[#757684]">
                    Belum ada aktivitas transaksi.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {recentNotifications.slice(0, 4).map((n) => (
                      <div
                        key={n.id_transaksi}
                        className="rounded-lg bg-[#F2F3FF] p-2.5 text-xs"
                      >
                        <p className="font-semibold text-[#131B2E]">
                          {n.aset.nama_aset}
                        </p>
                        <p className="text-[#444653]">
                          Status: <strong>{n.status}</strong> •{" "}
                          {formatTanggalId(n.tgl_mulai)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-3 pl-2">
              <div className="hidden text-right sm:block">
                <p className="text-[13px] font-semibold leading-[18px] tracking-[0.13px] text-[#131B2E]">
                  {user.nama}
                </p>
                <div className="flex items-center justify-end gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#006C49]" />
                  <span className="text-[11px] font-semibold leading-[16px] tracking-[0.33px] text-[#444653]">
                    {roleSubtitle}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="flex h-8 w-8 items-center justify-center rounded-[12px] bg-[#00288E] cursor-pointer"
                title="Profil Pengguna"
              >
                <img
                  src="/figma/dash-avatar-user.svg"
                  alt=""
                  width={18}
                  height={20}
                  className="h-4 w-4"
                />
              </button>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title="Keluar"
                className="inline-flex items-center gap-1 rounded-[8px] border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#444653] hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Keluar</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-[1600px] px-4 py-8 sm:px-8 space-y-6">
          {forbiddenAlert && (
            <div className="flex items-center gap-3 rounded-[8px] border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
              <span>
                Anda tidak memiliki hak akses untuk membuka halaman tersebut.
                Anda diarahkan kembali ke Dashboard sesuai peran Anda.
              </span>
            </div>
          )}

          {/* Top Greeting & Header Status */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold uppercase leading-[16px] tracking-[0.55px] text-[#444653]">
                  Ikhtisar Akun
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#006C49]" />
                <span className="text-[11px] font-semibold leading-[16px] tracking-[0.33px] text-[#006C49]">
                  Sinkronisasi Realtime
                </span>
              </div>

              <h1 className="font-manrope mt-1 text-[26px] font-bold leading-[34px] tracking-[-0.45px] text-[#131B2E] sm:text-[30px] sm:leading-[38px]">
                Halo, {user.nama} 👋
              </h1>

              <p className="mt-1 max-w-[672px] text-[14px] leading-[22px] text-[#444653]">
                Selamat datang di SaintekSpace. Berikut ringkasan aktivitas
                peminjaman fasilitas dan inventaris Anda di Fakultas Sains dan
                Teknologi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/kalender"
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#F2F3FF] px-4 py-2 text-[13px] font-semibold leading-[18px] tracking-[0.13px] text-[#00288E] shadow-[0_1px_1px_rgba(0,0,0,0.05)] hover:bg-[#EAEDFF]"
              >
                <img
                  src="/figma/dash-cal-chip.svg"
                  alt=""
                  width={18}
                  height={20}
                  className="h-4 w-4"
                />
                <span>Semester Genap 2024/2025</span>
              </Link>

              <Link
                href="/ajukan"
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#00288E] px-4 py-2 text-[13px] font-semibold leading-[18px] tracking-[0.13px] text-white shadow-[0_1px_1px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#001f70]"
              >
                <img
                  src="/figma/dash-plus.svg"
                  alt=""
                  width={18}
                  height={20}
                  className="h-4 w-4"
                />
                <span>Ajukan Baru</span>
              </Link>
            </div>
          </div>

          {/* Metric Summary Cards (4 Columns) */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {/* Card 1: Booking Ruangan */}
            <div className="flex flex-col justify-between rounded-[8px] bg-white p-6 shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <img
                    src="/figma/dash-kpi-room-sm.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="h-5 w-5"
                  />
                  <span className="text-[13px] font-medium text-[#444653]">
                    Booking Ruangan
                  </span>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#F2F3FF]">
                  <img
                    src="/figma/dash-kpi-room-box.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="h-4 w-4"
                  />
                </div>
              </div>

              <div className="mt-2 flex items-end justify-between">
                <span className="font-manrope text-[48px] font-extrabold leading-[48px] tracking-[-1.2px] text-[#131B2E]">
                  {stats.activeBookings}
                </span>
                <span className="inline-flex items-center gap-1 rounded-[12px] bg-[rgba(108,248,187,0.4)] px-2 py-0.5 text-[11px] font-semibold text-[#00714D]">
                  <img
                    src="/figma/dash-kpi-check.svg"
                    alt=""
                    width={14}
                    height={14}
                    className="h-3.5 w-3.5"
                  />
                  Aktif
                </span>
              </div>

              <div className="mt-4 space-y-1.5">
                <div className="h-1 w-full overflow-hidden rounded-full bg-[#EAEDFF]">
                  <div
                    className="h-full rounded-full bg-[#00288E]"
                    style={{ width: `${bookingQuotaRatio}%` }}
                  />
                </div>
                <p className="text-[12px] leading-[18px] text-[#444653]">
                  {stats.activeBookings} dari 3 batas kuota mingguan
                </p>
              </div>
            </div>

            {/* Card 2: Peminjaman Barang */}
            <div className="flex flex-col justify-between rounded-[8px] bg-white p-6 shadow-[0_1px_2px_0_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <img
                    src="/figma/dash-kpi-item-sm.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="h-5 w-5"
                  />
                  <span className="text-[13px] font-medium text-[#444653]">
                    Peminjaman Barang
                  </span>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#F2F3FF]">
                  <img
                    src="/figma/dash-kpi-item-box.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="h-4 w-4"
                  />
                </div>
              </div>

              <div className="mt-2 flex items-end justify-between">
                <span className="font-manrope text-[48px] font-extrabold leading-[48px] tracking-[-1.2px] text-[#131B2E]">
                  {stats.activeLoans}
                </span>
                <span className="inline-flex items-center gap-1 rounded-[12px] bg-[rgba(108,248,187,0.4)] px-2 py-0.5 text-[11px] font-semibold text-[#00714D]">
                  <img
                    src="/figma/dash-kpi-check.svg"
                    alt=""
                    width={14}
                    height={14}
                    className="h-3.5 w-3.5"
                  />
                  Aktif
                </span>
              </div>

              <div className="mt-4 space-y-1.5">
                <div className="h-1 w-full overflow-hidden rounded-full bg-[#EAEDFF]">
                  <div
                    className="h-full rounded-full bg-[#006C49]"
                    style={{ width: `${loanQuotaRatio}%` }}
                  />
                </div>
                <p className="text-[12px] leading-[18px] text-[#444653]">
                  {stats.activeLoanUnits} unit sedang dalam peminjaman
                </p>
              </div>
            </div>

            {/* Card 3: Total Pengajuan */}
            <Link
              href="/riwayat"
              className="flex flex-col justify-between rounded-[8px] bg-white p-6 shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <img
                    src="/figma/dash-kpi-folder-sm.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="h-5 w-5"
                  />
                  <span className="text-[13px] font-medium text-[#444653]">
                    Total Pengajuan
                  </span>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#F2F3FF]">
                  <img
                    src="/figma/dash-kpi-folder-box.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="h-4 w-4"
                  />
                </div>
              </div>

              <div className="mt-2 flex items-end justify-between">
                <span className="font-manrope text-[48px] font-extrabold leading-[48px] tracking-[-1.2px] text-[#131B2E]">
                  {stats.totalTransaksi}
                </span>
                <span className="rounded-[12px] bg-[#EAEDFF] px-2 py-0.5 text-[11px] font-semibold text-[#444653]">
                  Semua Status
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between text-[12px] leading-[18px] text-[#444653]">
                <span>
                  {stats.approvedCount} Disetujui • {stats.pendingCount} Menunggu
                </span>
                <img
                  src="/figma/dash-kpi-arrow.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="h-4 w-4"
                />
              </div>
            </Link>

            {/* Card 4: Riwayat */}
            <Link
              href="/riwayat"
              className="flex flex-col justify-between rounded-[8px] bg-white p-6 shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <img
                    src="/figma/dash-kpi-history-sm.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="h-5 w-5"
                  />
                  <span className="text-[13px] font-medium text-[#444653]">
                    Riwayat
                  </span>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#F2F3FF]">
                  <img
                    src="/figma/dash-kpi-history-box.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="h-4 w-4"
                  />
                </div>
              </div>

              <div className="mt-2 flex items-end justify-between">
                <span className="font-manrope text-[48px] font-extrabold leading-[48px] tracking-[-1.2px] text-[#131B2E]">
                  {stats.completedCount}
                </span>
                <span className="rounded-[12px] bg-[#EAEDFF] px-2 py-0.5 text-[11px] font-semibold text-[#444653]">
                  Transaksi
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between text-[12px] font-medium leading-[18px] text-[#006C49]">
                <span>Semua selesai tepat waktu</span>
                <img
                  src="/figma/dash-kpi-verified.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="h-4 w-4"
                />
              </div>
            </Link>
          </div>

          {/* Dual Column Layout: Jadwal Booking Terdekat & Peminjaman Barang Terdekat */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Left Column: Jadwal Booking Terdekat */}
            <section className="flex flex-col justify-between rounded-[8px] bg-white p-6 shadow-[0_1px_1px_rgba(0,0,0,0.05)]">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#00288E]" />
                    <h2 className="font-manrope text-[20px] font-semibold leading-[28px] text-[#131B2E]">
                      Jadwal Booking Terdekat
                    </h2>
                  </div>
                  <Link
                    href="/riwayat"
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#00288E] hover:underline"
                  >
                    <span>Lihat Semua</span>
                    <img
                      src="/figma/dash-chevron-right.svg"
                      alt=""
                      width={16}
                      height={16}
                      className="h-4 w-4"
                    />
                  </Link>
                </div>

                <div className="mt-4 space-y-4">
                  {roomBookings.length === 0 ? (
                    <div className="rounded-[8px] bg-[#F2F3FF] p-6 text-center text-sm text-[#444653]">
                      Belum ada jadwal booking ruangan aktif.{" "}
                      <Link
                        href="/ajukan?jenis=booking"
                        className="font-semibold text-[#00288E] hover:underline"
                      >
                        Ajukan Booking Ruangan
                      </Link>
                    </div>
                  ) : (
                    roomBookings.map((tx, index) => {
                      const pill = getStatusPillStyle(tx.status);
                      return (
                        <div
                          key={tx.id_transaksi}
                          className="flex flex-col gap-3 rounded-[8px] bg-[#F2F3FF] p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] bg-[#00288E]/10">
                              <img
                                src={
                                  index % 2 === 0
                                    ? "/figma/dash-room-theater.svg"
                                    : "/figma/dash-room-class.svg"
                                }
                                alt=""
                                width={24}
                                height={24}
                                className="h-6 w-6"
                              />
                            </div>

                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-manrope text-[16px] font-semibold leading-[24px] text-[#131B2E]">
                                  {tx.aset.nama_aset}
                                </h3>
                                <span className="rounded-[4px] bg-[#E2E7FF] px-1.5 py-0.5 text-[10px] font-normal text-[#444653]">
                                  {tx.aset.kapasitas_jumlah} Kursi
                                </span>
                              </div>

                              <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#444653]">
                                <img
                                  src="/figma/dash-clock.svg"
                                  alt=""
                                  width={14}
                                  height={16}
                                  className="h-4 w-3.5"
                                />
                                <span>
                                  {formatTanggalId(tx.tgl_mulai)} •{" "}
                                  {tx.jam_mulai} - {tx.jam_selesai} WIB
                                </span>
                              </p>

                              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                <span className="max-w-[200px] truncate rounded-[12px] bg-[#DAE2FD] px-2 py-0.5 text-[11px] font-semibold text-[#00288E]">
                                  {tx.keperluan}
                                </span>
                                <span className="text-[11px] font-semibold text-[#757684]">
                                  • {tx.aset.gedung.nama_gedung}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-row items-center justify-between gap-2 sm:flex-col sm:items-end">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-[12px] px-2.5 py-1 text-[11px] font-semibold ${pill.bg} ${pill.text}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${pill.dot}`}
                              />
                              {pill.label}
                            </span>
                            <Link
                              href={`/aset/${tx.id_aset}`}
                              className="text-[11px] font-semibold text-[#00288E] hover:underline"
                            >
                              Detail Ruangan
                            </Link>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 rounded-[8px] bg-[#E2E7FF]/60 p-4">
                <div className="flex items-center gap-2.5 text-[12px] text-[#131B2E]">
                  <img
                    src="/figma/dash-info.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="h-5 w-5 shrink-0"
                  />
                  <span>
                    Pemberitahuan: Batas pembatalan ruangan maksimal 6 jam
                    sebelum sesi.
                  </span>
                </div>
                <Link
                  href="/cara-kerja"
                  className="shrink-0 text-[11px] font-bold text-[#00288E] hover:underline"
                >
                  SOP
                </Link>
              </div>
            </section>

            {/* Right Column: Peminjaman Barang Terdekat */}
            <section className="flex flex-col justify-between rounded-[8px] bg-white p-6 shadow-[0_1px_1px_rgba(0,0,0,0.05)]">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#006C49]" />
                    <h2 className="font-manrope text-[20px] font-semibold leading-[28px] text-[#131B2E]">
                      Peminjaman Barang Terdekat
                    </h2>
                  </div>
                  <Link
                    href="/riwayat"
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#00288E] hover:underline"
                  >
                    <span>Lihat Semua</span>
                    <img
                      src="/figma/dash-chevron-right.svg"
                      alt=""
                      width={16}
                      height={16}
                      className="h-4 w-4"
                    />
                  </Link>
                </div>

                <div className="mt-4 space-y-4">
                  {itemLoans.length === 0 ? (
                    <div className="rounded-[8px] bg-[#F2F3FF] p-6 text-center text-sm text-[#444653]">
                      Belum ada peminjaman barang aktif.{" "}
                      <Link
                        href="/ajukan?jenis=peminjaman"
                        className="font-semibold text-[#00288E] hover:underline"
                      >
                        Ajukan Pinjam Barang
                      </Link>
                    </div>
                  ) : (
                    itemLoans.map((tx) => {
                      const thumb = getItemThumbnail(tx.aset.nama_aset);
                      const pill = getStatusPillStyle(tx.status);
                      const statusLabel =
                        tx.status === "Disetujui" ? "Siap Ambil" : pill.label;
                      return (
                        <div
                          key={tx.id_transaksi}
                          className="flex flex-col gap-3 rounded-[8px] bg-[#F2F3FF] p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={tx.aset.nama_aset}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Package className="h-6 w-6 text-[#00288E]" />
                              )}
                            </div>

                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <h3 className="font-manrope text-[16px] font-semibold leading-[24px] text-[#131B2E]">
                                  {tx.aset.nama_aset}
                                </h3>
                                <span className="text-[11px] font-medium text-[#444653]">
                                  • ID: AST-{String(tx.id_aset).padStart(3, "0")}
                                </span>
                              </div>

                              <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#444653]">
                                <img
                                  src="/figma/dash-clock.svg"
                                  alt=""
                                  width={14}
                                  height={16}
                                  className="h-4 w-3.5"
                                />
                                <span>
                                  {formatTanggalId(tx.tgl_mulai)} •{" "}
                                  {tx.jam_mulai} - {tx.jam_selesai} WIB
                                </span>
                              </p>

                              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                <span className="max-w-[180px] truncate rounded-[12px] bg-[#DAE2FD] px-2 py-0.5 text-[11px] font-semibold text-[#00288E]">
                                  {tx.keperluan}
                                </span>
                                <span className="text-[11px] font-semibold text-[#444653]">
                                  Stok Unit: {tx.aset.kapasitas_jumlah} Tersedia
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-row items-center justify-between gap-2 sm:flex-col sm:items-end">
                            <span
                              className={`inline-flex items-center gap-1 rounded-[12px] px-2.5 py-1 text-[11px] font-semibold ${pill.bg} ${pill.text}`}
                            >
                              <img
                                src="/figma/dash-qr.svg"
                                alt=""
                                width={13}
                                height={13}
                                className="h-3.5 w-3.5"
                              />
                              {statusLabel}
                            </span>
                            <Link
                              href={`/aset/${tx.id_aset}`}
                              className="text-[11px] font-semibold text-[#00288E] hover:underline"
                            >
                              Detail Barang
                            </Link>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 rounded-[8px] bg-[#E2E7FF]/60 p-4">
                <div className="flex items-center gap-2.5 text-[12px] text-[#131B2E]">
                  <img
                    src="/figma/dash-shield-check.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="h-5 w-5 shrink-0"
                  />
                  <span>
                    Harap tunjukkan KTM saat pengambilan di Resepsionis Gedung
                    ISDB FST.
                  </span>
                </div>
                <Link
                  href="/katalog"
                  className="shrink-0 text-[11px] font-bold text-[#006C49] hover:underline"
                >
                  Lokasi Lab
                </Link>
              </div>
            </section>
          </div>

          {/* Bottom Interactive Quick Actions Strip */}
          <section className="flex flex-col gap-4 rounded-[8px] bg-white p-6 shadow-[0_1px_1px_rgba(0,0,0,0.05)] md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#00288E]">
                <img
                  src="/figma/dash-bolt.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="h-5 w-5"
                />
              </div>
              <div>
                <h3 className="font-manrope text-[16px] font-semibold leading-[24px] text-[#131B2E]">
                  Butuh peminjaman mendadak untuk keperluan perkuliahan?
                </h3>
                <p className="text-[12px] leading-[18px] text-[#444653]">
                  Layanan fast-track tersedia untuk perkuliahan resmi pengganti
                  atau seminar skripsi darurat.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/cara-kerja"
                className="rounded-[8px] bg-[#EAEDFF] px-4 py-2 text-[13px] font-semibold leading-[18px] text-[#131B2E] transition-colors hover:bg-[#DAE2FD]"
              >
                Panduan Layanan
              </Link>
              <Link
                href="/tentang-kami"
                className="rounded-[8px] bg-[#00288E] px-4 py-2 text-[13px] font-semibold leading-[18px] text-white shadow-[0_1px_1px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#001f70]"
              >
                Hubungi Operator
              </Link>
            </div>
          </section>
        </main>
      </div>

      {/* Modal Profil Pengguna */}
      <Dialog
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title="Profil Akun SaintekSpace"
        description="Informasi identitas akun aktif yang terhubung ke sistem."
      >
        <div className="space-y-3 text-sm">
          <div className="rounded-[8px] bg-[#F2F3FF] p-4 space-y-2">
            <div className="flex justify-between gap-2">
              <span className="text-[#444653]">Nama Lengkap</span>
              <span className="font-semibold text-[#131B2E]">{user.nama}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#444653]">Email</span>
              <span className="font-mono text-xs text-[#131B2E]">{user.email}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#444653]">Program Studi / Unit</span>
              <span className="font-medium text-[#131B2E]">
                {user.program_studi}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#444653]">Hak Akses (Role)</span>
              <span className="font-semibold text-[#00288E]">
                {ROLE_LABELS[user.role]}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProfileOpen(false)}
              className="rounded-[8px] border border-slate-200 px-4 py-2 text-xs font-semibold text-[#444653] hover:bg-slate-50 cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-[8px] bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
            >
              {loggingOut ? "Keluar..." : "Keluar Akun"}
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
