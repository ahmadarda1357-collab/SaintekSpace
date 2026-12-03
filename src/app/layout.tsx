import type { Metadata } from "next";
import "./globals.css";
import { getSessionUser } from "@/lib/auth";
import { AppShellChrome } from "@/components/AppShellChrome";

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
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="font-jakarta min-h-screen antialiased">
        <AppShellChrome user={user}>{children}</AppShellChrome>
      </body>
    </html>
  );
}
