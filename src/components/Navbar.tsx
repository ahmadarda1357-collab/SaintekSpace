"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SessionPayload } from "@/lib/auth";

interface NavbarProps {
  user: SessionPayload | null;
}

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const publicLinks = [
    { href: "/", label: "Beranda" },
    { href: "/katalog", label: "Katalog" },
    { href: "/cara-kerja", label: "Cara Kerja" },
    { href: "/tentang-kami", label: "Tentang Kami" },
  ];

  return (
    <header
      className="no-print sticky top-0 z-40 border-b border-white/10 text-white"
      style={{
        background: "linear-gradient(90deg, #0D1B3E 0%, #080F24 100%)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-[8px] shadow-[0_4px_12px_rgba(37,99,235,0.35)]"
            style={{
              backgroundImage:
                "linear-gradient(42.51deg, rgb(37, 99, 235) 0%, rgb(34, 211, 238) 100%)",
            }}
          >
            <img
              src="/figma/home-logo-cube.svg"
              alt=""
              width={20}
              height={20}
              className="h-5 w-5"
            />
          </div>
          <div className="leading-tight">
            <span className="font-jakarta block text-lg font-extrabold tracking-[-0.5px]">
              <span className="text-white">Saintek</span>
              <span className="text-[#60A5FA]">Space</span>
            </span>
            <span className="block text-[10px] font-medium text-[#94A3B8]">
              FST UIN Walisongo
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {publicLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "py-1 transition-colors",
                  active
                    ? "border-b-2 border-[#60A5FA] text-white font-semibold"
                    : "text-[#CBD5E1] hover:text-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <Link
              href={user.role === "admin_sarana" ? "/admin" : "/dashboard"}
              className="inline-flex h-10 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-[#1E3A8A] shadow-sm hover:bg-slate-100"
            >
              {user.role === "admin_sarana" ? "Panel Admin" : "Dashboard"}
            </Link>
          ) : (
            <>
              <Link
                href="/register"
                className="inline-flex h-10 items-center justify-center rounded-full border border-white/25 px-5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Daftar
              </Link>
              <Link
                href="/login"
                className="inline-flex h-10 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-[#1E3A8A] shadow-sm hover:bg-slate-100"
              >
                Masuk
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-[#CBD5E1] hover:bg-white/10 md:hidden cursor-pointer"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#080F24] px-4 pb-5 pt-3 md:hidden">
          <div className="space-y-1">
            {publicLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "block rounded-lg px-3 py-2 text-sm font-medium",
                    active
                      ? "bg-[#2563EB] text-white font-semibold"
                      : "text-[#CBD5E1] hover:bg-white/10"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
            {user ? (
              <Link
                href={user.role === "admin_sarana" ? "/admin" : "/dashboard"}
                onClick={() => setMobileOpen(false)}
                className="col-span-2 rounded-full bg-white py-2 text-center text-sm font-semibold text-[#1E3A8A]"
              >
                {user.role === "admin_sarana" ? "Buka Panel Admin" : "Buka Dashboard"}
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-white/25 py-2 text-center text-sm font-semibold text-white"
                >
                  Daftar
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-white py-2 text-center text-sm font-semibold text-[#1E3A8A]"
                >
                  Masuk
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
