"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Calendar,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  Info,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { escapeCsvCell, formatTanggalId } from "@/lib/utils";
import { Badge, getStatusBadgeVariant } from "./ui/badge";
import { Dialog } from "./ui/dialog";

export interface RiwayatItem {
  id_transaksi: number;
  jenis: "booking" | "peminjaman";
  tgl_mulai: string;
  jam_mulai: string;
  tgl_selesai: string;
  jam_selesai: string;
  jumlah: number;
  keperluan: string;
  lampiran: string;
  status: "Menunggu" | "Disetujui" | "Ditolak" | "Selesai";
  catatan_admin: string | null;
  user: { nama: string; email: string; program_studi: string };
  aset: {
    id_aset: number;
    nama_aset: string;
    gedung: { nama_gedung: string };
    kategori: { nama_kategori: string };
  };
  pengembalian: {
    tgl_kembali: string;
    kondisi_kembali: string;
    catatan: string | null;
  } | null;
}

interface RiwayatClientProps {
  items: RiwayatItem[];
  showUserColumn: boolean;
}

export function RiwayatClient({ items, showUserColumn }: RiwayatClientProps) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [jenisTab, setJenisTab] = React.useState<"" | "booking" | "peminjaman">("");
  const [detailItem, setDetailItem] = React.useState<RiwayatItem | null>(null);
  const [syncing, setSyncing] = React.useState(false);

  const countBooking = items.filter((i) => i.jenis === "booking").length;
  const countPeminjaman = items.filter((i) => i.jenis === "peminjaman").length;
  const countAktif = items.filter(
    (i) => i.status === "Disetujui" || i.status === "Menunggu"
  ).length;
  const countSelesai = items.filter((i) => i.status === "Selesai").length;
  const countDitolak = items.filter((i) => i.status === "Ditolak").length;

  const filtered = React.useMemo(() => {
    return items.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (jenisTab && item.jenis !== jenisTab) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const match =
          item.aset.nama_aset.toLowerCase().includes(q) ||
          item.keperluan.toLowerCase().includes(q) ||
          item.user.nama.toLowerCase().includes(q) ||
          item.aset.gedung.nama_gedung.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [items, statusFilter, jenisTab, search]);

  function handleExportCsv() {
    const headers = [
      "ID",
      "Pemohon",
      "Aset",
      "Gedung",
      "Jenis",
      "Jumlah",
      "Tgl Mulai",
      "Jam Mulai",
      "Tgl Selesai",
      "Jam Selesai",
      "Keperluan",
      "Status",
      "Catatan Admin",
    ];
    const rows = filtered.map((tx) =>
      [
        tx.id_transaksi,
        tx.user.nama,
        tx.aset.nama_aset,
        tx.aset.gedung.nama_gedung,
        tx.jenis,
        tx.jumlah,
        tx.tgl_mulai,
        tx.jam_mulai,
        tx.tgl_selesai,
        tx.jam_selesai,
        tx.keperluan,
        tx.status,
        tx.catatan_admin || "-",
      ]
        .map(escapeCsvCell)
        .join(",")
    );
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.setAttribute("download", `riwayat-saintek-space-${Date.now()}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handleSync() {
    setSyncing(true);
    router.refresh();
    setTimeout(() => setSyncing(false), 500);
  }

  return (
    <div className="space-y-6 font-hanken">
      {/* Header Overview & Status Bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.55px] text-[#444653]">
            Arsip Akademik <ChevronRight className="h-3 w-3" />{" "}
            <span className="text-[#00288E]">Log Penggunaan</span>
          </p>
          <h1 className="font-manrope mt-1 text-[24px] font-bold leading-[32px] tracking-[-0.6px] text-[#131B2E]">
            Riwayat Penggunaan
          </h1>
          <p className="mt-1 text-[14px] text-[#444653]">
            {showUserColumn
              ? "Pantau seluruh pengajuan fasilitas, persetujuan admin laboratorium, dan audit pemakaian sarana FST."
              : "Pantau status pengajuan fasilitas, persetujuan admin laboratorium, dan riwayat pemakaian sarana Anda."}
          </p>
        </div>

        {/* Quick Stats Metric Pills */}
        <div className="inline-flex flex-wrap items-center gap-2 self-start rounded-[12px] bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
          <span className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#F2F3FF] px-3 py-1.5 text-[11px] font-semibold text-[#444653]">
            <span className="h-2 w-2 rounded-full bg-[#006C49]" />
            {countAktif} Aktif
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#F2F3FF] px-3 py-1.5 text-[11px] font-semibold text-[#444653]">
            <span className="h-2 w-2 rounded-full bg-[#00288E]" />
            {countSelesai} Selesai
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#F2F3FF] px-3 py-1.5 text-[11px] font-semibold text-[#444653]">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            {countDitolak} Ditolak
          </span>
        </div>
      </div>

      {/* Filter Tabs + Export/Sync */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setJenisTab("")}
            className={`inline-flex items-center gap-2 rounded-[8px] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              jenisTab === ""
                ? "bg-[#00288E] text-white"
                : "bg-white text-[#444653] hover:bg-[#F2F3FF]"
            }`}
          >
            <span>Semua</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                jenisTab === ""
                  ? "bg-white/20 text-white"
                  : "bg-[#EAEDFF] text-[#00288E]"
              }`}
            >
              {items.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setJenisTab("booking")}
            className={`inline-flex items-center gap-2 rounded-[8px] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              jenisTab === "booking"
                ? "bg-[#00288E] text-white"
                : "bg-white text-[#444653] hover:bg-[#F2F3FF]"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Booking Ruangan</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                jenisTab === "booking"
                  ? "bg-white/20 text-white"
                  : "bg-[#EAEDFF] text-[#00288E]"
              }`}
            >
              {countBooking}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setJenisTab("peminjaman")}
            className={`inline-flex items-center gap-2 rounded-[8px] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              jenisTab === "peminjaman"
                ? "bg-[#00288E] text-white"
                : "bg-white text-[#444653] hover:bg-[#F2F3FF]"
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            <span>Peminjaman Barang</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                jenisTab === "peminjaman"
                  ? "bg-white/20 text-white"
                  : "bg-[#EAEDFF] text-[#00288E]"
              }`}
            >
              {countPeminjaman}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#444653] hover:bg-[#F2F3FF] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Ekspor Log
          </button>
          <button
            type="button"
            onClick={handleSync}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#444653] hover:bg-[#F2F3FF] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
            Sinkronkan
          </button>
        </div>
      </div>

      {/* Search & Status Dropdown */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-9">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#757684]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama ruangan, barang, atau keperluan..."
            className="h-11 w-full rounded-[8px] border border-[#E2E8F0] bg-white pl-10 pr-4 text-sm text-[#131B2E] placeholder:text-[#757684] focus:border-[#00288E] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-11 w-full rounded-[8px] border border-[#E2E8F0] bg-white px-3.5 text-sm font-semibold text-[#131B2E] focus:border-[#00288E] focus:outline-none"
          >
            <option value="">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Disetujui">Disetujui</option>
            <option value="Selesai">Selesai</option>
            <option value="Ditolak">Ditolak</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-hidden rounded-[12px] border border-[#E2E8F0]/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        {filtered.length === 0 ? (
          <div className="py-14 text-center text-sm text-[#757684]">
            Tidak ada riwayat transaksi yang sesuai filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#F2F3FF] bg-[#FAF8FF] text-[11px] font-semibold uppercase tracking-[0.55px] text-[#757684]">
                  <th className="px-5 py-3.5">Tanggal</th>
                  <th className="px-5 py-3.5">Ruangan / Barang</th>
                  <th className="px-5 py-3.5">Keperluan</th>
                  <th className="px-5 py-3.5">Status Validasi</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F3FF]">
                {filtered.map((tx) => {
                  const isRuangan = tx.jenis === "booking";
                  const isRejected = tx.status === "Ditolak";
                  return (
                    <tr
                      key={tx.id_transaksi}
                      className="transition-colors hover:bg-[#FAF8FF]/80"
                    >
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-start gap-2">
                          <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#757684]" />
                          <div>
                            <p className="text-xs font-bold text-[#131B2E]">
                              {formatTanggalId(tx.tgl_mulai)}
                            </p>
                            <p className="text-[11px] text-[#757684]">
                              {tx.jam_mulai} - {tx.jam_selesai} WIB
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] ${
                              isRejected
                                ? "bg-red-50 text-red-600"
                                : "bg-[#EAEDFF] text-[#00288E]"
                            }`}
                          >
                            {isRuangan ? (
                              <Building2 className="h-4 w-4" />
                            ) : (
                              <Package className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <p className="font-manrope text-sm font-bold text-[#131B2E]">
                              {tx.aset.nama_aset}{" "}
                              {!isRuangan && (
                                <span className="text-xs font-medium text-[#444653]">
                                  ({tx.jumlah} unit)
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-[#757684]">
                              {tx.aset.gedung.nama_gedung}
                              {showUserColumn && ` • ${tx.user.nama}`}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 max-w-xs">
                        <p className="text-xs font-semibold text-[#131B2E] line-clamp-1">
                          {tx.keperluan}
                        </p>
                        {tx.catatan_admin && (
                          <p
                            className={`mt-0.5 text-[11px] line-clamp-1 ${
                              isRejected ? "text-red-600" : "text-[#757684]"
                            }`}
                          >
                            {tx.catatan_admin}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <Badge variant={getStatusBadgeVariant(tx.status)}>
                          ● {tx.status === "Disetujui" ? "Dikonfirmasi" : tx.status}
                        </Badge>
                      </td>

                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDetailItem(tx)}
                          className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#F2F3FF] px-3 py-1.5 text-xs font-semibold text-[#00288E] hover:bg-[#EAEDFF] cursor-pointer"
                        >
                          {isRejected ? (
                            <>
                              <Info className="h-3.5 w-3.5" />
                              Alasan
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" />
                              Detail
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[#F2F3FF] px-5 py-3 text-xs text-[#757684]">
          <span>
            Menampilkan <strong className="text-[#131B2E]">{filtered.length}</strong>{" "}
            dari {items.length} entri peminjaman
          </span>
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#00288E] text-xs font-bold text-white">
            1
          </span>
        </div>
      </div>

      {/* Bottom Notice Strip */}
      <div className="flex flex-col gap-3 rounded-[12px] bg-[#F2F3FF] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-white text-[#00288E] shadow-2xs">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#131B2E]">
              Ketentuan Pengembalian Sarana Lab
            </p>
            <p className="text-xs text-[#444653]">
              Seluruh inventaris peralatan laboratorium wajib dikembalikan tepat
              waktu melalui pencatatan Admin Sarana FST agar status transaksi
              menjadi Selesai.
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

      {/* Detail Modal */}
      <Dialog
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem ? detailItem.aset.nama_aset : "Detail Transaksi"}
        description={
          detailItem
            ? `#${detailItem.id_transaksi} • ${detailItem.aset.gedung.nama_gedung}`
            : ""
        }
      >
        {detailItem && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={detailItem.jenis === "booking" ? "blue" : "secondary"}>
                {detailItem.jenis === "booking"
                  ? "Booking Ruangan"
                  : `Peminjaman Barang (${detailItem.jumlah} unit)`}
              </Badge>
              <Badge variant={getStatusBadgeVariant(detailItem.status)}>
                {detailItem.status}
              </Badge>
            </div>

            <div className="rounded-[8px] bg-[#F2F3FF] p-4 space-y-2 text-xs">
              <p>
                <span className="text-[#757684]">Pemohon:</span>{" "}
                <strong className="text-[#131B2E]">
                  {detailItem.user.nama} ({detailItem.user.program_studi})
                </strong>
              </p>
              <p>
                <span className="text-[#757684]">Jadwal:</span>{" "}
                <strong className="text-[#131B2E]">
                  {formatTanggalId(detailItem.tgl_mulai)} ({detailItem.jam_mulai})
                  s.d. {formatTanggalId(detailItem.tgl_selesai)} (
                  {detailItem.jam_selesai})
                </strong>
              </p>
              <p>
                <span className="text-[#757684]">Keperluan:</span>{" "}
                <span className="text-[#131B2E]">{detailItem.keperluan}</span>
              </p>
            </div>

            {detailItem.catatan_admin && (
              <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-3 text-xs">
                <p className="font-bold text-[#131B2E]">Catatan Admin:</p>
                <p className="mt-1 text-[#444653]">{detailItem.catatan_admin}</p>
              </div>
            )}

            {detailItem.pengembalian && (
              <div className="rounded-[8px] border border-[#006C49]/25 bg-[rgba(108,248,187,0.2)] p-3 text-xs">
                <p className="font-bold text-[#00714D]">
                  Data Pengembalian ({formatTanggalId(detailItem.pengembalian.tgl_kembali)}):
                </p>
                <p className="mt-1 text-[#131B2E]">
                  Kondisi: <strong>{detailItem.pengembalian.kondisi_kembali}</strong>
                  {detailItem.pengembalian.catatan
                    ? ` — ${detailItem.pengembalian.catatan}`
                    : ""}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              {detailItem.lampiran ? (
                <a
                  href={detailItem.lampiran}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00288E] hover:underline"
                >
                  Buka Surat Permohonan <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="text-xs text-[#757684]">
                  Tanpa lampiran surat
                </span>
              )}
              <Link
                href={`/aset/${detailItem.aset.id_aset}`}
                className="rounded-[8px] bg-[#00288E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#001f70]"
              >
                Lihat Aset
              </Link>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
