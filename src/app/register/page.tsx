"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, UserPlus } from "lucide-react";
import { registerSchema } from "@/lib/validations";

const PRODI_FST = [
  "Teknologi Informasi",
  "Matematika",
  "Biologi",
  "Fisika",
  "Kimia",
  "Pendidikan Matematika",
  "Pendidikan Biologi",
  "Pendidikan Fisika",
  "Pendidikan Kimia",
  "Lainnya / Ormawa FST",
];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = React.useState({
    nama: "",
    email: "",
    password: "",
    program_studi: "Teknologi Informasi",
    no_hp: "",
  });
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      setError(
        parsed.error.errors[0]?.message || "Periksa data pendaftaran Anda."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mendaftar.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="font-jakarta min-h-screen bg-[#F5F7FA] flex flex-col items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-[1152px] overflow-hidden rounded-[16px] bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] grid grid-cols-1 lg:grid-cols-12 min-h-[680px]">
        {/* Left Form Container */}
        <div className="lg:col-span-6 flex flex-col justify-center bg-white px-6 py-10 sm:px-14 lg:px-16 lg:py-10">
          <div className="mx-auto w-full max-w-[448px]">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#2563EB] shadow-[0_4px_6px_-1px_rgba(59,130,246,0.3)]">
                <img
                  src="/figma/login-logo.svg"
                  alt="Logo SaintekSpace"
                  width={20}
                  height={20}
                  className="h-5 w-5"
                />
              </div>
              <span className="text-[24px] font-bold leading-[32px] tracking-[-0.6px]">
                <span className="text-[#0F172A]">Saintek</span>
                <span className="text-[#2563EB]">Space</span>
              </span>
            </Link>

            <div className="mt-6">
              <h1 className="text-[28px] font-extrabold leading-[34px] tracking-[-0.75px] text-[#0F172A]">
                Daftar Akun Peminjam
              </h1>
              <p className="mt-1.5 text-[14px] text-[#64748B]">
                Mahasiswa, Ormawa, atau Dosen FST UIN Walisongo Semarang
              </p>
            </div>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-[8px] border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#475569]">
                  Nama Lengkap
                </label>
                <input
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="Contoh: Ahmad Arsyadal Haq"
                  required
                  className="h-[44px] w-full rounded-[8px] border border-[#E2E8F0] px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#475569]">
                  Email Kampus
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="nama@walisongo.ac.id atau nama@student.walisongo.ac.id"
                  required
                  className="h-[44px] w-full rounded-[8px] border border-[#E2E8F0] px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <p className="mt-1 text-[11px] text-[#64748B]">
                  Wajib menggunakan email domain{" "}
                  <span className="font-semibold text-[#2563EB]">
                    @walisongo.ac.id
                  </span>{" "}
                  atau{" "}
                  <span className="font-semibold text-[#2563EB]">
                    @student.walisongo.ac.id
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#475569]">
                    Program Studi / Unit
                  </label>
                  <select
                    value={form.program_studi}
                    onChange={(e) =>
                      setForm({ ...form, program_studi: e.target.value })
                    }
                    className="h-[44px] w-full rounded-[8px] border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    {PRODI_FST.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#475569]">
                    No. HP / WhatsApp
                  </label>
                  <input
                    value={form.no_hp}
                    onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
                    placeholder="0812xxxxxxxx"
                    required
                    className="h-[44px] w-full rounded-[8px] border border-[#E2E8F0] px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#475569]">
                  Password
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Minimal 6 karakter"
                  required
                  className="h-[44px] w-full rounded-[8px] border border-[#E2E8F0] px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#2563EB] px-4 py-[13px] text-[14px] font-semibold text-white shadow-[0_10px_15px_-3px_rgba(59,130,246,0.25)] transition-colors hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                {loading ? "Mendaftarkan..." : "Daftar & Masuk"}
              </button>
            </form>

            <p className="mt-6 text-center text-[14px] font-medium text-[#64748B]">
              Sudah punya akun?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#2563EB] hover:underline"
              >
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>

        {/* Right Campus Container */}
        <div className="relative hidden lg:flex lg:col-span-6 flex-col justify-end overflow-hidden bg-[#0F172A] p-12">
          <img
            src="/figma/login-campus.png"
            alt="Gedung Kampus UIN Walisongo Semarang"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <img
            src="/figma/login-overlay.svg"
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />

          <div className="relative z-10 w-full max-w-[448px] rounded-[12px] border border-white/10 bg-[#0F172A]/80 p-6 shadow-2xl backdrop-blur-[6px]">
            <p className="text-[14px] italic leading-[22.75px] text-[#CBD5E1]">
              &ldquo;Fasilitas kampus, lebih mudah diakses untuk semua.&rdquo;
            </p>
            <div className="mt-3 flex items-center gap-2">
              <div className="flex h-5 w-5 items-center justify-center rounded-[4px] bg-[#3B82F6]">
                <img
                  src="/figma/login-badge-icon.svg"
                  alt=""
                  width={12}
                  height={12}
                  className="h-3 w-3"
                />
              </div>
              <span className="text-[18px] font-bold tracking-[-0.45px] text-white">
                SaintekSpace
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 w-full max-w-[1152px]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#2563EB]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
