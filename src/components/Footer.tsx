import Link from "next/link";
import { Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print border-t border-white/10 bg-[#080F24] text-[#94A3B8]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-[8px]"
                style={{
                  backgroundImage:
                    "linear-gradient(42.51deg, rgb(37, 99, 235) 0%, rgb(34, 211, 238) 100%)",
                }}
              >
                <img
                  src="/figma/home-logo-cube.svg"
                  alt=""
                  width={18}
                  height={18}
                  className="h-4 w-4"
                />
              </div>
              <span className="font-jakarta text-base font-extrabold text-white">
                Saintek<span className="text-[#60A5FA]">Space</span>
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
              Sistem Informasi Peminjaman Barang dan Booking Ruangan Fakultas
              Sains dan Teknologi (FST) UIN Walisongo Semarang.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white">Tautan Cepat</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/katalog" className="hover:text-white">
                  Katalog Ruangan &amp; Barang
                </Link>
              </li>
              <li>
                <Link href="/cara-kerja" className="hover:text-white">
                  Panduan Layanan
                </Link>
              </li>
              <li>
                <Link href="/tentang-kami" className="hover:text-white">
                  Tentang Tim Pengembang
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  Masuk Aplikasi
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white">Lokasi Fakultas</h4>
            <ul className="mt-3 space-y-2 text-sm text-[#94A3B8]">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
                <span>
                  Kampus 3 UIN Walisongo, Jl. Prof. Dr. Hamka Km. 2 Ngaliyan,
                  Kota Semarang, Jawa Tengah
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#60A5FA]" />
                <span>sarpras.fst@walisongo.ac.id</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 text-center text-xs text-[#64748B]">
          © 2026 Fakultas Sains dan Teknologi UIN Walisongo Semarang. All rights
          reserved.
        </div>
      </div>
    </footer>
  );
}
