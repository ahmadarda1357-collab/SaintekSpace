import type { Metadata } from "next";
import { Hanken_Grotesk, Manrope, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getSessionUser } from "@/lib/auth";
import { AppShellChrome } from "@/components/AppShellChrome";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hanken",
});

export const metadata: Metadata = {
  title: "SaintekSpace — Peminjaman Barang & Booking Ruangan FST UIN Walisongo",
  description:
    "Sistem Informasi Peminjaman Barang dan Booking Ruangan Fakultas Sains dan Teknologi (FST) UIN Walisongo Semarang.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${manrope.variable} ${hankenGrotesk.variable}`}
    >
      <body className={`${plusJakarta.className} min-h-screen antialiased`}>
        <AppShellChrome user={user}>{children}</AppShellChrome>
      </body>
    </html>
  );
}
