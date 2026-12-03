"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  Edit3,
  KeyRound,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { ROLE_LABELS, type UserRole } from "@/lib/rbac";
import { Dialog } from "./ui/dialog";

interface ProfilClientProps {
  user: {
    id_user: number;
    nama: string;
    email: string;
    role: UserRole;
    program_studi: string;
    no_hp: string;
  };
  stats: {
    totalTransaksi: number;
    disetujui: number;
    selesai: number;
  };
}

export function ProfilClient({ user, stats }: ProfilClientProps) {
  const router = useRouter();
  const [infoModal, setInfoModal] = React.useState<"edit" | "password" | null>(null);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const initials = user.nama
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const roleBadgeText =
    user.role === "peminjam"
      ? "S1 Reguler - Mahasiswa Aktif"
      : "Petugas Sarana & Prasarana";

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

  return (
    <div className="space-y-6">
      {/* Page Header Title Area */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-manrope text-[24px] font-bold leading-[32px] tracking-[-0.6px] text-[#131B2E]">
            Profil Pengguna
          </h1>
          <p className="mt-1 text-[13px] text-[#444653]">
            Kelola informasi identitas, kredensial akademik, dan preferensi akun
            SaintekSpace
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#444653]">
          <Link href="/dashboard" className="hover:text-[#00288E]">
            Dashboard
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#757684]" />
          <span className="text-[#00288E]">Profil</span>
        </div>
      </div>

      {/* Unified Main Profile Card */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05)] sm:p-8 space-y-8">
        {/* Profile Header */}
        <div className="flex flex-col gap-5 border-b border-[#E2E8F0] pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-[12px] bg-[#00288E] text-2xl font-extrabold text-white shadow-sm">
              {initials}
              <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#2563EB] text-white">
                <ShieldCheck className="h-3.5 w-3.5" />
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-manrope text-[20px] font-bold text-[#131B2E]">
                  {user.nama}
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-[12px] bg-[rgba(108,248,187,0.4)] px-2.5 py-0.5 text-[11px] font-semibold text-[#00714D]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00714D]" />
                  {roleBadgeText}
                </span>
              </div>
              <p className="mt-1 text-[13px] text-[#444653]">
                ID Akun: USR-{String(user.id_user).padStart(4, "0")} •{" "}
                {user.program_studi}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#006C49]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Terverifikasi Sistem Akademik FST UIN Walisongo
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setInfoModal("edit")}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#00288E] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#001f70] cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Ubah Profil
            </button>
            <button
              type="button"
              onClick={() => setInfoModal("password")}
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-white px-4 py-2 text-[13px] font-semibold text-[#444653] hover:bg-[#F2F3FF] cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Ganti Password
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-red-200 bg-red-50 px-4 py-2 text-[13px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              {loggingOut ? "Keluar..." : "Keluar Akun"}
            </button>
          </div>
        </div>

        {/* Informasi Data Akademik & Kontak */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-manrope text-[15px] font-bold text-[#00288E]">
              Informasi Data Akademik &amp; Kontak
            </h3>
            <span className="rounded-[12px] bg-[#F2F3FF] px-3 py-1 text-[11px] font-semibold text-[#444653]">
              Terintegrasi SIAKAD
            </span>
          </div>

          <div className="grid grid-cols-1 gap-x-10 divide-y divide-[#F2F3FF] md:grid-cols-2">
            <div className="flex items-center justify-between py-3.5 text-sm">
              <span className="text-[#757684]">ID Pengguna</span>
              <span className="font-semibold text-[#131B2E]">
                USR-{String(user.id_user).padStart(4, "0")}
              </span>
            </div>

            <div className="flex items-center justify-between py-3.5 text-sm">
              <span className="text-[#757684]">Email Kampus</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#131B2E]">
                <Mail className="h-3.5 w-3.5 text-[#00288E]" />
                {user.email}
              </span>
            </div>

            <div className="flex items-center justify-between py-3.5 text-sm">
              <span className="text-[#757684]">Program Studi / Unit</span>
              <span className="font-semibold text-[#131B2E]">
                {user.program_studi}
              </span>
            </div>

            <div className="flex items-center justify-between py-3.5 text-sm">
              <span className="text-[#757684]">No. Handphone / WhatsApp</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#131B2E]">
                <Phone className="h-3.5 w-3.5 text-[#00288E]" />
                {user.no_hp}
              </span>
            </div>

            <div className="flex items-center justify-between py-3.5 text-sm">
              <span className="text-[#757684]">Fakultas</span>
              <span className="font-semibold text-[#131B2E]">
                Fakultas Sains dan Teknologi
              </span>
            </div>

            <div className="flex items-center justify-between py-3.5 text-sm">
              <span className="text-[#757684]">Peran &amp; Aktivitas</span>
              <span className="inline-flex items-center gap-2">
                <span className="rounded-[12px] bg-[rgba(108,248,187,0.4)] px-2 py-0.5 text-[11px] font-semibold text-[#00714D]">
                  Aktif
                </span>
                <span className="font-semibold text-[#131B2E]">
                  {ROLE_LABELS[user.role]} ({stats.totalTransaksi} transaksi)
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Keamanan Akun & Sesi */}
        <div className="flex flex-col gap-3 rounded-[8px] bg-[#F2F3FF] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-white text-[#00288E] shadow-xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[13px] font-bold text-[#131B2E]">
                  Keamanan Akun &amp; Sesi
                </p>
                <span className="rounded-[12px] bg-[rgba(108,248,187,0.4)] px-2 py-0.5 text-[10px] font-semibold text-[#00714D]">
                  JWT HTTP-Only Aktif
                </span>
              </div>
              <p className="text-[12px] text-[#444653]">
                {stats.disetujui} pengajuan sedang disetujui • {stats.selesai}{" "}
                transaksi selesai • Terproteksi RBAC SaintekSpace
              </p>
            </div>
          </div>

          <Link
            href="/riwayat"
            className="inline-flex items-center justify-center rounded-[8px] border border-[#E2E8F0] bg-white px-4 py-2 text-[12px] font-semibold text-[#00288E] hover:bg-[#EAEDFF]"
          >
            Lihat Log Aktivitas
          </Link>
        </div>
      </div>

      <Dialog
        open={Boolean(infoModal)}
        onClose={() => setInfoModal(null)}
        title={
          infoModal === "edit"
            ? "Pembaruan Data Profil"
            : "Permintaan Ganti Password"
        }
        description="Sinkronisasi data civitas akademika FST UIN Walisongo"
      >
        <div className="space-y-4 text-sm text-[#444653]">
          <p>
            {infoModal === "edit"
              ? "Perubahan data identitas akademik (Nama, Program Studi, Email, dan Role) dikelola terpusat oleh Petugas Admin Sarana & Prasarana FST melalui Panel Admin."
              : "Untuk keamanan akun kampus, silakan ajukan reset atau pembaruan password melalui Petugas Admin Sarana FST di Gedung Dekanat / sarpras.fst@walisongo.ac.id."}
          </p>
          <div className="flex justify-end gap-2">
            {user.role === "admin_sarana" && (
              <Link
                href="/admin"
                className="rounded-[8px] bg-[#00288E] px-4 py-2 text-xs font-semibold text-white"
              >
                Buka Panel Admin
              </Link>
            )}
            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="rounded-[8px] border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#444653] cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
