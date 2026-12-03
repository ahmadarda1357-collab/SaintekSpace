"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Info,
  Package,
  PlusCircle,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Badge, getStatusBadgeVariant } from "./ui/badge";

export interface AsetItem {
  id_aset: number;
  id_gedung: number;
  id_kategori: number;
  nama_aset: string;
  kapasitas_jumlah: number;
  kondisi: string;
  status: string;
  gambar?: string | null;
  gedung: { id_gedung: number; nama_gedung: string; lokasi: string };
  kategori: { id_kategori: number; nama_kategori: string };
  sisa_tersedia?: number;
  _count?: { jadwal_kuliah: number };
}

export interface GedungItem {
  id_gedung: number;
  nama_gedung: string;
  lokasi: string;
}

interface KatalogClientProps {
  initialAsets: AsetItem[];
  gedungList: GedungItem[];
  kategoriList: Array<{ id_kategori: number; nama_kategori: string }>;
  initialGedungFilter?: string;
  initialTab?: "ruangan" | "barang" | "semua";
  initialQuery?: string;
  todaySessionsCount: number;
  isLoggedIn?: boolean;
}

function getBuildingPhoto(namaGedung: string, idx: number): string {
  const lower = namaGedung.toLowerCase();
  if (lower.includes("isdb")) return "/figma/gedung-isdb.png";
  if (lower.includes("lab")) return "/figma/gedung-ilc3.png";
  if (lower.includes("dekanat") || lower.includes("teater"))
    return "/figma/gedung-ilc2.png";
  const fallback = [
    "/figma/gedung-ilc2.png",
    "/figma/gedung-isdb.png",
    "/figma/gedung-ilc3.png",
  ];
  return fallback[idx % fallback.length];
}

function getBarangPhoto(namaAset: string): string | null {
  const lower = namaAset.toLowerCase();
  if (lower.includes("proyektor")) return "/figma/barang-projector.png";
  if (lower.includes("kamera")) return "/figma/barang-camera.png";
  if (lower.includes("sound")) return "/figma/barang-sound.png";
  if (lower.includes("laptop")) return "/figma/barang-laptop.png";
  if (lower.includes("tripod")) return "/figma/barang-tripod.png";
  if (lower.includes("mic")) return "/figma/barang-mic.png";
  return null;
}

export function KatalogClient({
  initialAsets,
  gedungList,
  initialGedungFilter = "",
  initialTab = "ruangan",
  initialQuery = "",
  todaySessionsCount,
  isLoggedIn = false,
}: KatalogClientProps) {
  const [activeTab, setActiveTab] = React.useState<"ruangan" | "barang" | "semua">(
    initialQuery ? "semua" : initialTab
  );
  const [search, setSearch] = React.useState(initialQuery);
  const [gedungId, setGedungId] = React.useState(initialGedungFilter);
  const [roomTypeFilter, setRoomTypeFilter] = React.useState<string>("all");
  const [onlyAvailable, setOnlyAvailable] = React.useState(false);
  const [sortBy, setSortBy] = React.useState<"default" | "capacity" | "name">(
    "default"
  );

  const roomsSectionRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setActiveTab(initialQuery ? "semua" : initialTab);
  }, [initialTab, initialQuery]);

  React.useEffect(() => {
    setSearch(initialQuery);
  }, [initialQuery]);

  const ruanganAll = React.useMemo(
    () =>
      initialAsets.filter(
        (a) => a.kategori.nama_kategori.toLowerCase() === "ruangan"
      ),
    [initialAsets]
  );

  const barangAll = React.useMemo(
    () =>
      initialAsets.filter(
        (a) => a.kategori.nama_kategori.toLowerCase() === "barang"
      ),
    [initialAsets]
  );

  const ruanganReadyCount = ruanganAll.filter(
    (r) => r.status === "Tersedia" && r.kondisi !== "Rusak"
  ).length;

  const totalBarangReadyUnits = barangAll.reduce(
    (sum, b) =>
      b.status === "Tersedia" && b.kondisi !== "Rusak"
        ? sum + (b.sisa_tersedia ?? b.kapasitas_jumlah)
        : sum,
    0
  );

  const filteredItems = React.useMemo(() => {
    let list = initialAsets.filter((item) => {
      const isRuangan = item.kategori.nama_kategori.toLowerCase() === "ruangan";
      if (activeTab === "ruangan" && !isRuangan) return false;
      if (activeTab === "barang" && isRuangan) return false;
      if (gedungId && String(item.id_gedung) !== gedungId) return false;

      if (activeTab === "ruangan" && roomTypeFilter !== "all") {
        const lowerName = item.nama_aset.toLowerCase();
        if (roomTypeFilter === "kelas" && !lowerName.includes("kelas")) return false;
        if (roomTypeFilter === "teater" && !lowerName.includes("teater") && !lowerName.includes("seminar"))
          return false;
        if (roomTypeFilter === "rapat" && !lowerName.includes("rapat") && !lowerName.includes("sidang"))
          return false;
        if (roomTypeFilter === "lab" && !lowerName.includes("lab")) return false;
      }

      if (onlyAvailable && (item.status !== "Tersedia" || item.kondisi === "Rusak")) {
        return false;
      }

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !item.nama_aset.toLowerCase().includes(q) &&
          !item.gedung.nama_gedung.toLowerCase().includes(q)
        ) {
          return false;
        }
      }

      return true;
    });

    if (sortBy === "capacity") {
      list = [...list].sort((a, b) => b.kapasitas_jumlah - a.kapasitas_jumlah);
    } else if (sortBy === "name") {
      list = [...list].sort((a, b) => a.nama_aset.localeCompare(b.nama_aset));
    }

    return list;
  }, [
    initialAsets,
    activeTab,
    gedungId,
    roomTypeFilter,
    onlyAvailable,
    search,
    sortBy,
  ]);

  function handleSelectGedung(id: number) {
    setGedungId(String(id));
    roomsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="space-y-6 font-hanken">
      {/* Mode Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-[8px] bg-[#EAEDFF] p-1">
          {(
            [
              { id: "ruangan", label: `Booking Ruangan (${ruanganAll.length})` },
              { id: "barang", label: `Peminjaman Barang (${barangAll.length})` },
              { id: "semua", label: `Semua Aset (${initialAsets.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                setRoomTypeFilter("all");
              }}
              className={`rounded-[6px] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === t.id
                  ? "bg-[#00288E] text-white shadow-xs"
                  : "text-[#444653] hover:text-[#131B2E]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {(search || gedungId || roomTypeFilter !== "all" || onlyAvailable) && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setGedungId("");
              setRoomTypeFilter("all");
              setOnlyAvailable(false);
            }}
            className="text-xs font-semibold text-[#00288E] hover:underline cursor-pointer"
          >
            Reset Semua Filter
          </button>
        )}
      </div>

      {/* HEADER: BOOKING RUANGAN vs PEMINJAMAN BARANG */}
      {activeTab !== "barang" ? (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.55px] text-[#444653]">
              Fasilitas Terpadu /{" "}
              <span className="text-[#00288E]">Pilih Gedung</span>
            </p>
            <h1 className="font-manrope mt-1 text-[28px] font-bold leading-[36px] tracking-[-0.75px] text-[#131B2E]">
              {activeTab === "ruangan"
                ? "Booking Ruangan"
                : "Katalog Ruangan & Barang"}
            </h1>
            <p className="mt-1 text-[14px] text-[#444653]">
              Reservasi ruang kelas, laboratorium riset, teater, dan auditorium
              FST UIN Walisongo.
            </p>
          </div>

          <div className="inline-flex items-center gap-4 self-start rounded-[8px] bg-white px-4 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#006C49]" />
              <div>
                <p className="text-[11px] font-semibold text-[#444653]">
                  Total Ruang Siap Pakai
                </p>
                <p className="font-manrope text-[15px] font-bold text-[#131B2E]">
                  {ruanganReadyCount} Ruangan
                </p>
              </div>
            </div>
            <div className="h-8 w-px bg-[#E2E7FF]" />
            <div className="flex items-center gap-2">
              <img
                src="/figma/dash-cal-chip.svg"
                alt=""
                width={18}
                height={18}
                className="h-4.5 w-4.5"
              />
              <div>
                <p className="text-[11px] font-semibold text-[#444653]">
                  Jadwal Aktif Hari Ini
                </p>
                <p className="font-manrope text-[15px] font-bold text-[#131B2E]">
                  {todaySessionsCount} Sesi
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.55px] text-[#444653]">
              Fasilitas &amp; Logistik /{" "}
              <span className="text-[#00288E]">Peminjaman Aset</span>
            </p>
            <h1 className="font-manrope mt-1 text-[28px] font-bold leading-[36px] tracking-[-0.75px] text-[#131B2E]">
              Peminjaman Barang
            </h1>
            <p className="mt-1 text-[14px] text-[#444653]">
              Daftar inventaris sarana multimedia dan perlengkapan perkuliahan
              FST UIN Walisongo.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-[8px] bg-[#F2F3FF] p-1 shadow-[0_1px_1px_rgba(0,0,0,0.05)]">
            <div className="flex items-center gap-1.5 rounded-[4px] bg-white px-4 py-1.5 text-[11px] font-semibold text-[#131B2E] shadow-2xs">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#006C49]" />
              <span>{totalBarangReadyUnits} Unit Siap Pinjam</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-[#444653]">
              <Clock className="h-3.5 w-3.5" />
              <span>Durasi Max: 3 Hari</span>
            </div>
          </div>
        </div>
      )}

      {/* FILTER BAR */}
      {activeTab !== "barang" ? (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setGedungId("");
                setRoomTypeFilter("all");
              }}
              className={`inline-flex items-center gap-1.5 rounded-[8px] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                gedungId === "" && roomTypeFilter === "all"
                  ? "bg-[#00288E] text-white"
                  : "bg-white text-[#444653] hover:bg-[#F2F3FF]"
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              Semua Gedung
            </button>
            {[
              { id: "kelas", label: "Ruang Kelas" },
              { id: "teater", label: "Ruang Teater" },
              { id: "rapat", label: "Ruang Rapat" },
              { id: "lab", label: "Laboratorium" },
            ].map((rt) => (
              <button
                key={rt.id}
                type="button"
                onClick={() =>
                  setRoomTypeFilter((prev) => (prev === rt.id ? "all" : rt.id))
                }
                className={`rounded-[8px] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  roomTypeFilter === rt.id
                    ? "bg-[#00288E] text-white"
                    : "bg-white text-[#444653] hover:bg-[#F2F3FF]"
                }`}
              >
                {rt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isLoggedIn && (
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#757684]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari ruangan atau gedung..."
                  className="h-9 rounded-[8px] border border-[#E2E8F0] bg-white pl-9 pr-3 text-xs text-[#131B2E] placeholder:text-[#757684] focus:border-[#00288E] focus:outline-none"
                />
              </div>
            )}

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "default" | "capacity" | "name")
              }
              className="h-9 rounded-[8px] border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#131B2E] focus:border-[#00288E] focus:outline-none"
            >
              <option value="default">Urutan: Default</option>
              <option value="capacity">Kapasitas Terbanyak</option>
              <option value="name">Nama A–Z</option>
            </select>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-[8px] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)] sm:flex-row sm:items-center sm:justify-between">
          {!isLoggedIn ? (
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#757684]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari barang..."
                className="h-10 w-full rounded-[6px] bg-[#F2F3FF] pl-10 pr-4 text-sm text-[#131B2E] placeholder:text-[#757684] focus:outline-none focus:ring-2 focus:ring-[#00288E]/20"
              />
            </div>
          ) : (
            <div className="text-xs font-medium text-[#444653]">
              {search ? (
                <span>
                  Hasil pencarian untuk{" "}
                  <strong className="text-[#00288E]">&ldquo;{search}&rdquo;</strong>
                </span>
              ) : (
                <span>Gunakan bilah pencarian di atas untuk mencari barang atau ruangan.</span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={gedungId}
              onChange={(e) => setGedungId(e.target.value)}
              className="h-10 rounded-[6px] bg-[#F2F3FF] px-3.5 text-xs font-semibold text-[#131B2E] focus:outline-none"
            >
              <option value="">Gedung: Semua Gedung</option>
              {gedungList.map((g) => (
                <option key={g.id_gedung} value={String(g.id_gedung)}>
                  {g.nama_gedung}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setOnlyAvailable((prev) => !prev)}
              className={`h-10 rounded-[6px] px-4 text-xs font-semibold transition-colors cursor-pointer ${
                onlyAvailable
                  ? "bg-[#006C49] text-white"
                  : "bg-[#00288E] text-white hover:bg-[#001f70]"
              }`}
            >
              {onlyAvailable ? "✓ Tersedia Saja" : "Tersedia Saja"}
            </button>
          </div>
        </div>
      )}

      {/* BUILDING SHOWCASE CARDS (Matching Figma 1:3597 on Ruangan / Semua view) */}
      {activeTab === "ruangan" && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {gedungList.map((g, idx) => {
            const roomsInGedung = ruanganAll.filter(
              (r) => r.id_gedung === g.id_gedung
            );
            const readyInGedung = roomsInGedung.filter(
              (r) => r.status === "Tersedia" && r.kondisi !== "Rusak"
            ).length;
            const isSelected = gedungId === String(g.id_gedung);

            return (
              <div
                key={g.id_gedung}
                className={`overflow-hidden rounded-[12px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] transition-all ${
                  isSelected
                    ? "ring-2 ring-[#00288E]"
                    : "border border-[#E2E8F0]/70 hover:shadow-md"
                }`}
              >
                <div className="relative h-48 w-full overflow-hidden bg-[#F2F3FF]">
                  <img
                    src={getBuildingPhoto(g.nama_gedung, idx)}
                    alt={g.nama_gedung}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#131B2E] shadow-xs">
                    <span className="h-2 w-2 rounded-full bg-[#006C49]" />
                    {readyInGedung} ruangan tersedia
                  </div>
                  <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#00288E] shadow-xs">
                    <Bookmark className="h-4 w-4" />
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <div>
                    <h3 className="font-manrope text-[17px] font-bold text-[#131B2E]">
                      {g.nama_gedung}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-xs text-[#444653]">
                      {roomsInGedung.map((r) => r.nama_aset).join(", ") || g.lokasi}
                    </p>
                  </div>

                  <p className="text-[11px] text-[#757684] line-clamp-1">
                    {g.lokasi}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleSelectGedung(g.id_gedung)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#F2F3FF] py-2.5 text-xs font-semibold text-[#00288E] transition-colors hover:bg-[#EAEDFF] cursor-pointer"
                  >
                    <span>
                      {isSelected ? "Gedung Terpilih" : "Lihat Detail"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ASSET GRID (Rooms or Items) */}
      <div ref={roomsSectionRef} className="space-y-4">
        <div className="flex items-center justify-between text-xs text-[#444653]">
          <span>
            Menampilkan <strong className="text-[#131B2E]">{filteredItems.length}</strong>{" "}
            {activeTab === "barang"
              ? "inventaris barang"
              : activeTab === "ruangan"
                ? "ruangan FST"
                : "aset FST"}
            {gedungId && (
              <>
                {" "}
                di{" "}
                <strong className="text-[#00288E]">
                  {gedungList.find((g) => String(g.id_gedung) === gedungId)?.nama_gedung}
                </strong>
              </>
            )}
          </span>
          {gedungId && (
            <button
              type="button"
              onClick={() => setGedungId("")}
              className="font-semibold text-[#00288E] hover:underline cursor-pointer"
            >
              Tampilkan Semua Gedung
            </button>
          )}
        </div>

        {filteredItems.length === 0 ? (
          <div className="rounded-[12px] bg-white py-14 text-center shadow-xs">
            <p className="font-manrope text-base font-bold text-[#131B2E]">
              Tidak ada aset yang sesuai filter.
            </p>
            <p className="mt-1 text-sm text-[#757684]">
              Coba ubah kata kunci pencarian atau pilih gedung lain.
            </p>
          </div>
        ) : activeTab === "barang" ? (
          /* 3-Column Barang Cards matching Figma 1:4741 */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const photo = item.gambar || getBarangPhoto(item.nama_aset);
              const isUnavailable =
                item.status === "Tidak Tersedia" || item.kondisi === "Rusak";
              const sisa = item.sisa_tersedia ?? item.kapasitas_jumlah;

              return (
                <div
                  key={item.id_aset}
                  className="flex flex-col justify-between rounded-[12px] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)] border border-[#E2E8F0]/70 transition-shadow hover:shadow-md"
                >
                  <div>
                    <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-[8px] bg-[#F2F3FF]">
                      {photo ? (
                        <img
                          src={photo}
                          alt={item.nama_aset}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package className="h-12 w-12 text-[#00288E]/60" />
                      )}
                      <span className="absolute right-2.5 top-2.5">
                        <Badge variant={getStatusBadgeVariant(item.status)}>
                          {item.status}
                        </Badge>
                      </span>
                    </div>

                    <div className="mt-4 flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-manrope text-[15px] font-bold text-[#131B2E]">
                          {item.nama_aset}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#444653]">
                          Stok:{" "}
                          <strong className="text-[#131B2E]">
                            {sisa} / {item.kapasitas_jumlah} unit
                          </strong>{" "}
                          • {item.gedung.nama_gedung}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-[6px] bg-[#EAEDFF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#00288E]">
                        FST-{String(item.id_aset).padStart(2, "0")}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Link
                      href={`/ajukan?aset=${item.id_aset}`}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-[8px] py-2.5 text-xs font-semibold text-white transition-colors ${
                        isUnavailable
                          ? "pointer-events-none bg-slate-300"
                          : "bg-[#00288E] hover:bg-[#001f70]"
                      }`}
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      <span>Pinjam</span>
                    </Link>
                    <Link
                      href={`/aset/${item.id_aset}`}
                      className="rounded-[8px] bg-[#F2F3FF] px-3.5 py-2.5 text-xs font-semibold text-[#00288E] hover:bg-[#EAEDFF]"
                    >
                      Detail
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Rooms / All Assets Grid */
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const isRuangan =
                item.kategori.nama_kategori.toLowerCase() === "ruangan";
              const isUnavailable =
                item.status === "Tidak Tersedia" || item.kondisi === "Rusak";

              return (
                <div
                  key={item.id_aset}
                  className="flex flex-col justify-between rounded-[12px] border border-[#E2E8F0]/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-all hover:border-[#2563EB]/40 hover:shadow-md"
                >
                  <div>
                    {item.gambar && (
                      <div className="mb-3.5 h-36 w-full overflow-hidden rounded-[8px] bg-[#F2F3FF]">
                        <img
                          src={item.gambar}
                          alt={item.nama_aset}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={isRuangan ? "blue" : "secondary"}>
                        {isRuangan ? (
                          <Building2 className="h-3 w-3" />
                        ) : (
                          <Package className="h-3 w-3" />
                        )}
                        {item.kategori.nama_kategori}
                      </Badge>
                      <div className="flex items-center gap-1.5">
                        <Badge variant={getStatusBadgeVariant(item.kondisi)}>
                          {item.kondisi}
                        </Badge>
                        <Badge variant={getStatusBadgeVariant(item.status)}>
                          {item.status}
                        </Badge>
                      </div>
                    </div>

                    <h3 className="font-manrope mt-3 text-[17px] font-bold text-[#131B2E]">
                      {item.nama_aset}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#757684]">
                      {item.gedung.nama_gedung}
                    </p>

                    <div className="mt-4 rounded-[8px] bg-[#F2F3FF] p-3 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[#444653]">
                          {isRuangan
                            ? "Kapasitas Kursi"
                            : "Stok Sisa / Total"}
                        </span>
                        <span className="font-bold text-[#131B2E]">
                          {isRuangan
                            ? `${item.kapasitas_jumlah} Kursi`
                            : `${item.sisa_tersedia ?? item.kapasitas_jumlah} / ${item.kapasitas_jumlah} Unit`}
                        </span>
                      </div>
                      {isRuangan && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#444653]">
                            Jadwal Kuliah Rutin
                          </span>
                          <span className="font-semibold text-[#00288E]">
                            {item._count?.jadwal_kuliah ?? 0} Sesi/Minggu
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Link
                      href={`/aset/${item.id_aset}`}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-[8px] bg-[#F2F3FF] py-2.5 text-xs font-semibold text-[#00288E] transition-colors hover:bg-[#EAEDFF]"
                    >
                      <CalendarClock className="h-3.5 w-3.5" />
                      <span>Detail &amp; Slot</span>
                    </Link>
                    <Link
                      href={`/ajukan?aset=${item.id_aset}`}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-[8px] py-2.5 text-xs font-semibold text-white transition-colors ${
                        isUnavailable
                          ? "pointer-events-none bg-slate-300"
                          : "bg-[#00288E] hover:bg-[#001f70]"
                      }`}
                    >
                      <span>{isRuangan ? "Booking" : "Pinjam"}</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* BOTTOM POLICY / AVAILABILITY STRIP matching Figma */}
      {activeTab !== "barang" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4 rounded-[12px] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[#00288E] font-manrope font-bold text-sm">
                <Info className="h-4 w-4" />
                <span>Ketentuan Peminjaman Ruangan</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#444653]">
                Pengajuan peminjaman harus dilakukan sebelum kegiatan
                berlangsung. Surat permohonan resmi wajib dilampirkan pada
                formulir pengajuan.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-[8px] bg-[#F2F3FF] px-3.5 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#131B2E]">
                <Clock className="h-3.5 w-3.5 text-[#00288E]" />
                Jam Operasional: 07.00 - 21.00 WIB
              </span>
              <Link
                href="/cara-kerja"
                className="font-bold text-[#00288E] hover:underline"
              >
                Unduh SOP
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 rounded-[12px] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-manrope text-sm font-bold text-[#131B2E]">
                Ketersediaan Terjadwal - Hari Ini
              </h3>
              <div className="flex items-center gap-4 text-xs text-[#444653]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#006C49]" />
                  Kosong
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-slate-300" />
                  Digunakan
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {gedungList.map((g) => {
                const rooms = ruanganAll.filter(
                  (r) => r.id_gedung === g.id_gedung
                );
                const ready = rooms.filter((r) => r.status === "Tersedia").length;
                const pct =
                  rooms.length > 0 ? Math.round((ready / rooms.length) * 100) : 0;
                return (
                  <div
                    key={g.id_gedung}
                    className="rounded-[8px] bg-[#FAF8FF] p-3 border border-[#E2E8F0]"
                  >
                    <p className="text-xs font-bold text-[#131B2E] truncate">
                      {g.nama_gedung}
                    </p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className="h-full rounded-full bg-[#006C49]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#444653]">
                      {ready} dari {rooms.length} ruangan siap pakai
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-[12px] bg-[#F2F3FF] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-white text-[#00288E] shadow-2xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#131B2E]">
                Ketentuan Peminjaman Inventaris
              </p>
              <p className="text-xs text-[#444653]">
                Peminjaman wajib melampirkan surat permohonan resmi dan membawa
                KTM fisik saat pengambilan di Lab Terpadu / Sarpras FST.
              </p>
            </div>
          </div>
          <Link
            href="/cara-kerja"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#00288E] hover:underline"
          >
            Baca SOP Lengkap <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
