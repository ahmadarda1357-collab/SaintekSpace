"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, Filter, Printer } from "lucide-react";
import { escapeCsvCell, formatTanggalId } from "@/lib/utils";
import { Badge, getStatusBadgeVariant } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input, Select } from "./ui/input";

interface LaporanTransaksi {
  id_transaksi: number;
  jenis: "booking" | "peminjaman";
  tgl_mulai: string;
  jam_mulai: string;
  tgl_selesai: string;
  jam_selesai: string;
  jumlah: number;
  keperluan: string;
  status: string;
  user: { nama: string; program_studi: string };
  aset: {
    id_aset: number;
    id_gedung: number;
    id_kategori: number;
    nama_aset: string;
    gedung: { nama_gedung: string };
    kategori: { nama_kategori: string };
  };
  pengembalian: {
    tgl_kembali: string;
    kondisi_kembali: string;
  } | null;
}

interface LaporanClientProps {
  initialTransaksi: LaporanTransaksi[];
  gedungList: Array<{ id_gedung: number; nama_gedung: string }>;
  kategoriList: Array<{ id_kategori: number; nama_kategori: string }>;
  asetList: Array<{ id_aset: number; nama_aset: string }>;
}

const CHART_COLORS = [
  "#00288E",
  "#2563EB",
  "#006C49",
  "#60A5FA",
  "#1E3A8A",
  "#0EA5E9",
  "#6366F1",
  "#64748B",
];

export function LaporanClient({
  initialTransaksi,
  gedungList,
  kategoriList,
  asetList,
}: LaporanClientProps) {
  const [tglMulai, setTglMulai] = React.useState("");
  const [tglSelesai, setTglSelesai] = React.useState("");
  const [gedungId, setGedungId] = React.useState("");
  const [kategoriId, setKategoriId] = React.useState("");
  const [asetId, setAsetId] = React.useState("");
  const [status, setStatus] = React.useState("");

  const filtered = React.useMemo(() => {
    return initialTransaksi.filter((tx) => {
      if (tglMulai && tx.tgl_selesai < tglMulai) return false;
      if (tglSelesai && tx.tgl_mulai > tglSelesai) return false;
      if (gedungId && String(tx.aset.id_gedung) !== gedungId) return false;
      if (kategoriId && String(tx.aset.id_kategori) !== kategoriId) return false;
      if (asetId && String(tx.aset.id_aset) !== asetId) return false;
      if (status && tx.status !== status) return false;
      return true;
    });
  }, [initialTransaksi, tglMulai, tglSelesai, gedungId, kategoriId, asetId, status]);

  const kpi = React.useMemo(() => {
    const total = filtered.length;
    const totalBooking = filtered.filter((t) => t.jenis === "booking").length;
    const totalPeminjaman = filtered.filter((t) => t.jenis === "peminjaman").length;
    const disetujuiAtauSelesai = filtered.filter(
      (t) => t.status === "Disetujui" || t.status === "Selesai"
    ).length;
    const rasioPersetujuan =
      total > 0 ? Math.round((disetujuiAtauSelesai / total) * 100) : 0;
    const kembaliRusak = filtered.filter(
      (t) => t.pengembalian?.kondisi_kembali === "rusak"
    ).length;

    const freq = new Map<string, number>();
    for (const tx of filtered) {
      freq.set(tx.aset.nama_aset, (freq.get(tx.aset.nama_aset) || 0) + 1);
    }
    const topAset =
      Array.from(freq.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || "-";

    return {
      total,
      totalBooking,
      totalPeminjaman,
      rasioPersetujuan,
      kembaliRusak,
      topAset,
    };
  }, [filtered]);

  const chartPerGedung = React.useMemo(() => {
    const map = new Map<
      string,
      { gedung: string; booking: number; peminjaman: number }
    >();
    for (const tx of filtered) {
      const name = tx.aset.gedung.nama_gedung.replace("Gedung ", "");
      const entry = map.get(name) || { gedung: name, booking: 0, peminjaman: 0 };
      if (tx.jenis === "booking") entry.booking += 1;
      else entry.peminjaman += 1;
      map.set(name, entry);
    }
    return Array.from(map.values());
  }, [filtered]);

  const chartPerAset = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of filtered) {
      map.set(tx.aset.nama_aset, (map.get(tx.aset.nama_aset) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [filtered]);

  function handleExportCsv() {
    const headers = [
      "ID",
      "Pemohon",
      "Program Studi",
      "Aset",
      "Kategori",
      "Gedung",
      "Jenis",
      "Jumlah",
      "Tgl Mulai",
      "Jam Mulai",
      "Tgl Selesai",
      "Jam Selesai",
      "Keperluan",
      "Status",
      "Kondisi Kembali",
    ];
    const rows = filtered.map((tx) =>
      [
        tx.id_transaksi,
        tx.user.nama,
        tx.user.program_studi,
        tx.aset.nama_aset,
        tx.aset.kategori.nama_kategori,
        tx.aset.gedung.nama_gedung,
        tx.jenis,
        tx.jumlah,
        tx.tgl_mulai,
        tx.jam_mulai,
        tx.tgl_selesai,
        tx.jam_selesai,
        tx.keperluan,
        tx.status,
        tx.pengembalian?.kondisi_kembali || "-",
      ]
        .map(escapeCsvCell)
        .join(",")
    );

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `laporan-saintek-space-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 font-hanken">
      {/* Filter & Export Actions */}
      <Card className="no-print">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#444653]">
              <Filter className="h-3.5 w-3.5 text-[#00288E]" />
              Filter Periode &amp; Fasilitas
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleExportCsv}>
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button size="sm" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Cetak Laporan (PDF)
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#757684]">
                Dari Tanggal
              </label>
              <Input
                type="date"
                value={tglMulai}
                onChange={(e) => setTglMulai(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#757684]">
                Sampai Tanggal
              </label>
              <Input
                type="date"
                value={tglSelesai}
                onChange={(e) => setTglSelesai(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#757684]">
                Gedung
              </label>
              <Select value={gedungId} onChange={(e) => setGedungId(e.target.value)}>
                <option value="">Semua Gedung</option>
                {gedungList.map((g) => (
                  <option key={g.id_gedung} value={String(g.id_gedung)}>
                    {g.nama_gedung}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#757684]">
                Kategori
              </label>
              <Select value={kategoriId} onChange={(e) => setKategoriId(e.target.value)}>
                <option value="">Semua Kategori</option>
                {kategoriList.map((k) => (
                  <option key={k.id_kategori} value={String(k.id_kategori)}>
                    {k.nama_kategori}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#757684]">
                Aset
              </label>
              <Select value={asetId} onChange={(e) => setAsetId(e.target.value)}>
                <option value="">Semua Aset</option>
                {asetList.map((a) => (
                  <option key={a.id_aset} value={String(a.id_aset)}>
                    {a.nama_aset}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#757684]">
                Status
              </label>
              <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Semua Status</option>
                <option value="Menunggu">Menunggu</option>
                <option value="Disetujui">Disetujui</option>
                <option value="Ditolak">Ditolak</option>
                <option value="Selesai">Selesai</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Print Header */}
      <div className="hidden print:block border-b-2 border-[#131B2E] pb-3 mb-4">
        <h2 className="text-xl font-bold">
          Laporan Rekapitulasi Peminjaman Barang &amp; Booking Ruangan
        </h2>
        <p className="text-sm">
          Fakultas Sains dan Teknologi (FST) — UIN Walisongo Semarang
        </p>
      </div>

      {/* KPI Ringkas */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-[#757684]">Total Booking Ruangan</p>
            <p className="font-manrope mt-1 text-2xl font-extrabold text-[#00288E]">
              {kpi.totalBooking}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-[#757684]">Total Pinjam Barang</p>
            <p className="font-manrope mt-1 text-2xl font-extrabold text-[#2563EB]">
              {kpi.totalPeminjaman}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-[#757684]">Rasio Persetujuan</p>
            <p className="font-manrope mt-1 text-2xl font-extrabold text-[#006C49]">
              {kpi.rasioPersetujuan}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-[#757684]">Aset Paling Sering Dipakai</p>
            <p className="font-manrope mt-1 text-sm font-bold text-[#131B2E] line-clamp-2">
              {kpi.topAset}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-[#757684]">Barang Kembali Rusak</p>
            <p className="font-manrope mt-1 text-2xl font-extrabold text-red-600">
              {kpi.kembaliRusak}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Grafik Rekap */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Penggunaan Fasilitas per Gedung</CardTitle>
            <CardDescription>
              Perbandingan jumlah booking ruangan dan peminjaman barang tiap gedung FST.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {chartPerGedung.length === 0 ? (
              <p className="pt-24 text-center text-sm text-[#757684]">
                Tidak ada data untuk ditampilkan.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartPerGedung}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="gedung" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="booking"
                    name="Booking Ruangan"
                    fill="#00288E"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="peminjaman"
                    name="Peminjaman Barang"
                    fill="#2563EB"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Proporsi Aset Paling Banyak Diajukan</CardTitle>
            <CardDescription>
              Distribusi 6 aset teratas berdasarkan frekuensi transaksi.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            {chartPerAset.length === 0 ? (
              <p className="pt-24 text-center text-sm text-[#757684]">
                Tidak ada data untuk ditampilkan.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 8, right: 16, bottom: 8, left: 16 }}>
                  <Pie
                    data={chartPerAset}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="44%"
                    innerRadius={32}
                    outerRadius={68}
                    paddingAngle={2}
                  >
                    {chartPerAset.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={CHART_COLORS[idx % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${value} transaksi`,
                      name,
                    ]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={72}
                    wrapperStyle={{ fontSize: "11px", lineHeight: "16px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tabel Detail Laporan */}
      <Card className="print-area">
        <CardHeader>
          <CardTitle className="text-base">
            Tabel Rekapitulasi Transaksi ({filtered.length} Data)
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-xs uppercase text-[#757684]">
                <th className="py-2.5 pr-3">ID</th>
                <th className="py-2.5 pr-3">Pemohon</th>
                <th className="py-2.5 pr-3">Aset &amp; Gedung</th>
                <th className="py-2.5 pr-3">Jenis</th>
                <th className="py-2.5 pr-3">Jadwal</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5">Pengembalian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F3FF]">
              {filtered.map((tx) => (
                <tr key={tx.id_transaksi}>
                  <td className="py-2.5 pr-3 text-[#757684]">#{tx.id_transaksi}</td>
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-[#131B2E]">{tx.user.nama}</p>
                    <p className="text-xs text-[#757684]">{tx.user.program_studi}</p>
                  </td>
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-[#131B2E]">{tx.aset.nama_aset}</p>
                    <p className="text-xs text-[#757684]">{tx.aset.gedung.nama_gedung}</p>
                  </td>
                  <td className="py-2.5 pr-3 capitalize">
                    {tx.jenis} ({tx.jumlah})
                  </td>
                  <td className="py-2.5 pr-3 text-xs text-[#444653]">
                    {formatTanggalId(tx.tgl_mulai)} {tx.jam_mulai} – {tx.jam_selesai}
                  </td>
                  <td className="py-2.5 pr-3">
                    <Badge variant={getStatusBadgeVariant(tx.status)}>{tx.status}</Badge>
                  </td>
                  <td className="py-2.5 text-xs">
                    {tx.pengembalian ? (
                      <Badge
                        variant={getStatusBadgeVariant(tx.pengembalian.kondisi_kembali)}
                      >
                        {tx.pengembalian.kondisi_kembali}
                      </Badge>
                    ) : (
                      <span className="text-[#757684]">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
