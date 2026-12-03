"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import type { SessionPayload } from "@/lib/auth";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SaintekShell } from "./SaintekShell";

const STANDALONE_ROUTES = ["/", "/login", "/register"];

export function AppShellChrome({
  user,
  children,
}: {
  user: SessionPayload | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (STANDALONE_ROUTES.includes(pathname)) {
    return <>{children}</>;
  }

  // Halaman /dashboard merender SaintekShell (atau DashboardClient) langsung;
  // namun jika seluruh halaman internal memakai SaintekShell saat user login,
  // kita cukup hindari double-shell di /dashboard!
  if (pathname === "/dashboard") {
    return <>{children}</>;
  }

  if (user) {
    return <SaintekShell user={user}>{children}</SaintekShell>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8FF]">
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <Footer />
    </div>
  );
}
