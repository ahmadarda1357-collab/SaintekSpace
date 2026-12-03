"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Info } from "lucide-react";
import { loginSchema } from "@/lib/validations";

const DEMO_ACCOUNTS = [
  {
    label: "Peminjam (Mahasiswa)",
    email: "mahasiswa@walisongo.ac.id",
    password: "password123",
  },
  {
    label: "Admin Sarana",
    email: "admin.sarana@walisongo.ac.id",
    password: "password123",
  },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [rememberMe, setRememberMe] = React.useState(false);
  const [forgotNotice, setForgotNotice] = React.useState(false);
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function submitLogin(targetEmail: string, targetPassword: string) {
    setError("");
    const parsed = loginSchema.safeParse({
      email: targetEmail,
      password: targetPassword,
    });
    if (!parsed.success) {
      setError(
        parsed.error.errors[0]?.message || "Periksa kembali email dan password."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk.");
        return;
      }

      const target =
        data.user?.role === "admin_sarana"
          ? rawRedirect && rawRedirect !== "/dashboard"
            ? rawRedirect
            : "/admin"
          : rawRedirect || "/dashboard";

      router.push(target);
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi ke server.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitLogin(email, password);
  }

  return (
    <div className="font-jakarta min-h-screen bg-[#F5F7FA] flex flex-col items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      {/* Main Split Card matching Figma 1:3007 */}
      <div className="w-full max-w-[1152px] overflow-hidden rounded-[16px] bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] grid grid-cols-1 lg:grid-cols-12 min-h-[680px]">
        {/* Left Form Container */}
        <div className="lg:col-span-6 flex flex-col justify-center bg-white px-6 py-10 sm:px-14 lg:px-20 lg:py-12">
          <div className="mx-auto w-full max-w-[448px]">
            {/* Logo */}
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#2563EB] shadow-[0_4px_6px_-1px_rgba(59,130,246,0.3),0_2px_4px_-2px_rgba(59,130,246,0.3)]">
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

            {/* Greeting Titles */}
            <div className="mt-8">
              <h1 className="text-[30px] font-extrabold leading-[36px] tracking-[-0.75px] text-[#0F172A]">
                Selamat Datang!
              </h1>
              <p className="mt-2 text-[14px] leading-[20px] text-[#64748B]">
                Silakan masuk ke akun Anda untuk melanjutkan
              </p>
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-2 rounded-[8px] border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {forgotNotice && (
              <div className="mt-5 flex items-start gap-2 rounded-[8px] border border-blue-200 bg-blue-50 p-3 text-xs text-[#1E3A8A]">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Untuk reset password akun kampus, hubungi Admin Sarana &amp;
                  Prasarana FST di{" "}
                  <strong>sarpras.fst@walisongo.ac.id</strong>.
                </span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {/* Email Input */}
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-[14px]">
                  <img
                    src="/figma/login-user.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="h-5 w-5"
                  />
                </span>
                <input
                  id="identifier"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email / NIM / Username"
                  required
                  className="h-[46px] w-full rounded-[8px] border border-[#E2E8F0] bg-white pl-[42px] pr-4 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* Password Input */}
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-[14px]">
                  <img
                    src="/figma/login-lock.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="h-5 w-5"
                  />
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="h-[46px] w-full rounded-[8px] border border-[#E2E8F0] bg-white pl-[42px] pr-[44px] text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center pr-[14px] cursor-pointer"
                  aria-label="Tampilkan atau sembunyikan password"
                >
                  <img
                    src="/figma/login-eye.svg"
                    alt=""
                    width={20}
                    height={20}
                    className="h-5 w-5 opacity-80 hover:opacity-100"
                  />
                </button>
              </div>

              {/* Remember Me & Forgot Password Row */}
              <div className="flex items-center justify-between pb-1 pt-1 text-[14px]">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded-[4px] border border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                  />
                  <span className="font-medium text-[#475569]">Ingat saya</span>
                </label>

                <button
                  type="button"
                  onClick={() => setForgotNotice((prev) => !prev)}
                  className="font-medium text-[#2563EB] hover:underline cursor-pointer"
                >
                  Lupa password?
                </button>
              </div>

              {/* Masuk Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-[8px] bg-[#2563EB] px-4 py-[14px] text-center text-[14px] font-semibold leading-[20px] text-white shadow-[0_10px_15px_-3px_rgba(59,130,246,0.25),0_4px_6px_-4px_rgba(59,130,246,0.25)] transition-colors hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
              >
                {loading ? "Memproses..." : "Masuk"}
              </button>
            </form>

            {/* Registration Link */}
            <p className="mt-8 text-center text-[14px] font-medium text-[#64748B]">
              Belum punya akun?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#2563EB] hover:underline"
              >
                Daftar di sini
              </Link>
            </p>
          </div>
        </div>

        {/* Right Decorative Campus Container */}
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

          {/* Feature Card Badge */}
          <div className="relative z-10 w-full max-w-[448px] rounded-[12px] border border-white/10 bg-[#0F172A]/80 p-6 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] backdrop-blur-[6px]">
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
              <span className="text-[18px] font-bold leading-[28px] tracking-[-0.45px] text-white">
                SaintekSpace
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Discreet Demo Bar & Back to Home */}
      <div className="mt-6 flex w-full max-w-[1152px] flex-col items-center justify-between gap-3 text-xs text-[#64748B] sm:flex-row">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-medium text-[#475569] hover:text-[#2563EB]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="font-semibold text-[#475569]">
            Akun Demo (pw: <code>password123</code>):
          </span>
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              disabled={loading}
              onClick={() => {
                setEmail(acc.email);
                setPassword(acc.password);
                submitLogin(acc.email, acc.password);
              }}
              className="rounded-full border border-[#CBD5E1] bg-white px-3 py-1 text-[11px] font-semibold text-[#1E3A8A] shadow-2xs transition-colors hover:border-[#2563EB] hover:bg-blue-50 cursor-pointer"
            >
              {acc.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center text-sm text-[#64748B]">
          Memuat halaman login...
        </div>
      }
    >
      <LoginContent />
    </React.Suspense>
  );
}
