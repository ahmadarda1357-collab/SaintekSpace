"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  RefreshCw,
} from "lucide-react";
import type { RoomSlotItem } from "@/lib/scheduling";
import { formatTanggalId } from "@/lib/utils";
import { Badge, getStatusBadgeVariant } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";

interface AsetDetailClientProps {
  aset: {
    id_aset: number;
    nama_aset: string;
    kapasitas_jumlah: number;
    kondisi: string;
    status: string;
    gambar?: string | null;
    gedung: { nama_gedung: string; lokasi: string };
    kategori: { nama_kategori: string };
    jadwal_kuliah: Array<{
      id_jadwal: number;
      hari: string;
      jam_mulai: string;
      jam_selesai: string;
      mata_kuliah: string | null;
    }>;
  };
  defaultDate: string;
}

export function AsetDetailClient({ aset, defaultDate }: AsetDetailClientProps) {
  const router = useRouter();
  const isRuangan = aset.kategori.nama_kategori.toLowerCase() === "ruangan";

  const [selectedDate, setSelectedDate] = React.useState(defaultDate);
  const [loadingSlots, setLoadingSlots] = React.useState(false);
  const [hariLabel, setHariLabel] = React.useState("");
  const [slots, setSlots] = React.useState<RoomSlotItem[]>([]);
  const [itemAvailability, setItemAvailability] = React.useState<{
    sisaStok: number;
    kapasitasTotal: number;
    totalTerpinjam: number;
  } | null>(null);

  const loadAvailability = React.useCallback(
    async (dateValue: string) => {
      setLoadingSlots(true);
      try {
        const res = await fetch(`/api/aset/${aset.id_aset}/slots?date=${dateValue}`);
        if (!res.ok) return;
        const data = await res.json();
        setHariLabel(data.hari || "");
        if (data.kategori === "Ruangan") {
          setSlots(data.slots || []);
        } else if (data.availability) {
          setItemAvailability(data.availability);
        }
      } finally {
        setLoadingSlots(false);
      }
    },
    [aset.id_aset]
  );

  React.useEffect(() => {
    loadAvailability(selectedDate);
  }, [selectedDate, loadAvailability]);

  function handleSlotClick(slot: RoomSlotItem) {
    if (slot.status !== "Kosong") return;
    router.push(
      `/ajukan?aset=${aset.id_aset}&tgl=${selectedDate}&jam_mulai=${slot.jam_mulai}&jam_selesai=${slot.jam_selesai}`
    );
  }

  return (
    <div className="space-y-6 font-hanken">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={isRuangan ? "/katalog?tab=ruangan" : "/katalog?tab=barang"}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke {isRuangan ? "Booking Ruangan" : "Peminjaman Barang"}
          </Button>
        </Link>
        <Link href={`/ajukan?aset=${aset.id_aset}&tgl=${selectedDate}`}>
          <Button size="sm">
            <CheckCircle2 className="h-4 w-4" />
            {isRuangan ? "Ajukan Booking Ruangan" : "Ajukan Pinjam Barang"}
          </Button>
        </Link>
      </div>

      {/* Info Utama Aset */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant={isRuangan ? "blue" : "secondary"}>
              {isRuangan ? (
                <Building2 className="h-3.5 w-3.5" />
              ) : (
                <Package className="h-3.5 w-3.5" />
              )}
              {aset.kategori.nama_kategori}
            </Badge>
            <div className="flex items-center gap-2">
              <Badge variant={getStatusBadgeVariant(aset.kondisi)}>
                Kondisi: {aset.kondisi}
              </Badge>
              <Badge variant={getStatusBadgeVariant(aset.status)}>
                {aset.status}
              </Badge>
            </div>
          </div>
          <CardTitle className="mt-2 text-2xl">{aset.nama_aset}</CardTitle>
          <CardDescription className="flex items-center gap-1.5 text-[#444653]">
            <MapPin className="h-4 w-4 text-[#00288E]" />
            {aset.gedung.nama_gedung} — {aset.gedung.lokasi}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {aset.gambar && (
            <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-[#F2F3FF]">
              <img
                src={aset.gambar}
                alt={aset.nama_aset}
                className="max-h-72 w-full object-cover"
              />
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[8px] bg-[#F2F3FF] p-4">
              <p className="text-xs text-[#444653]">
                {isRuangan ? "Kapasitas Kursi" : "Total Stok Unit"}
              </p>
              <p className="font-manrope mt-1 text-xl font-bold text-[#131B2E]">
                {aset.kapasitas_jumlah} {isRuangan ? "Kursi" : "Unit"}
              </p>
            </div>
            <div className="rounded-[8px] bg-[#F2F3FF] p-4">
              <p className="text-xs text-[#444653]">Gedung Lokasi</p>
              <p className="font-manrope mt-1 text-sm font-bold text-[#131B2E]">
                {aset.gedung.nama_gedung}
              </p>
            </div>
            <div className="rounded-[8px] bg-[#EAEDFF] p-4">
              <p className="text-xs text-[#00288E] font-semibold">
                Jam Operasional Kampus
              </p>
              <p className="font-manrope mt-1 text-lg font-bold text-[#00288E]">
                07:00 – 21:00 WIB
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Deteksi Slot Kosong & Jadwal Kuliah (Khusus Ruangan) atau Cek Stok (Barang) */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-[#00288E]" />
                {isRuangan
                  ? "Cek Jadwal & Slot Kosong Ruangan"
                  : "Cek Ketersediaan Stok Barang per Tanggal"}
              </CardTitle>
              <CardDescription>
                {isRuangan
                  ? "Pilih tanggal untuk mendeteksi hari kuliah dan klik slot Kosong untuk langsung mengisi jam booking."
                  : "Pilih tanggal untuk melihat sisa unit yang masih tersedia pada hari tersebut."}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-44"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => loadAvailability(selectedDate)}
                title="Muat ulang"
              >
                <RefreshCw className={`h-4 w-4 ${loadingSlots ? "animate-spin" : ""}`} />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[8px] bg-[#F2F3FF] px-4 py-2.5 text-sm">
            <span>
              Tanggal Dipilih:{" "}
              <strong className="text-[#131B2E]">
                {hariLabel}, {formatTanggalId(selectedDate)}
              </strong>
            </span>
            {isRuangan && (
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#006C49]" />
                  Kosong (Klik untuk Booking)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#94A3B8]" />
                  Jadwal Kuliah
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  Menunggu
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  Sudah Di-booking
                </span>
              </div>
            )}
          </div>

          {isRuangan ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {slots.map((slot) => {
                const isKosong = slot.status === "Kosong";
                const colorClass =
                  slot.status === "Kosong"
                    ? "border-[#006C49]/25 bg-[rgba(108,248,187,0.16)] hover:border-[#006C49] hover:bg-[rgba(108,248,187,0.28)] cursor-pointer"
                    : slot.status === "Kuliah"
                      ? "border-[#E2E8F0] bg-[#F2F3FF] opacity-85"
                      : slot.status === "Menunggu"
                        ? "border-amber-200 bg-amber-50"
                        : "border-red-200 bg-red-50";

                return (
                  <button
                    key={slot.jam_mulai}
                    type="button"
                    disabled={!isKosong}
                    onClick={() => handleSlotClick(slot)}
                    className={`flex flex-col items-start rounded-[8px] border p-3.5 text-left transition-all ${colorClass}`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#131B2E]">
                        <Clock className="h-3.5 w-3.5 text-[#00288E]" />
                        {slot.jam_mulai} – {slot.jam_selesai}
                      </span>
                      <Badge
                        variant={
                          slot.status === "Kosong"
                            ? "default"
                            : slot.status === "Menunggu"
                              ? "amber"
                              : slot.status === "Disetujui"
                                ? "destructive"
                                : "secondary"
                        }
                      >
                        {slot.status === "Disetujui" ? "Terisi" : slot.status}
                      </Badge>
                    </div>
                    <p className="mt-1.5 line-clamp-1 text-xs text-[#444653]">
                      {slot.keterangan}
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[8px] border border-[#006C49]/25 bg-[rgba(108,248,187,0.18)] p-5">
              {itemAvailability ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#131B2E]">
                      Sisa Stok Tersedia pada {formatTanggalId(selectedDate)}
                    </p>
                    <p className="mt-1 text-xs text-[#444653]">
                      {itemAvailability.totalTerpinjam} unit sedang diajukan/dipinjam
                      dari total {itemAvailability.kapasitasTotal} unit.
                    </p>
                  </div>
                  <div className="font-manrope text-2xl font-extrabold text-[#00714D]">
                    {itemAvailability.sisaStok} Unit Siap Pinjam
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#444653]">Memuat ketersediaan stok...</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabel Jadwal Kuliah Rutin (Khusus Ruangan) */}
      {isRuangan && (
        <Card>
          <CardHeader>
            <CardTitle>Jadwal Kuliah Rutin ({aset.nama_aset})</CardTitle>
            <CardDescription>
              Daftar jadwal perkuliahan mingguan yang otomatis diblokir oleh sistem saat pengajuan booking.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {aset.jadwal_kuliah.length === 0 ? (
              <p className="text-sm text-[#757684]">
                Belum ada jadwal perkuliahan rutin yang terdaftar pada ruangan ini.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs uppercase text-[#757684]">
                      <th className="py-2.5 pr-4">Hari</th>
                      <th className="py-2.5 pr-4">Waktu</th>
                      <th className="py-2.5">Mata Kuliah / Kegiatan Rutin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2F3FF]">
                    {aset.jadwal_kuliah.map((j) => (
                      <tr key={j.id_jadwal}>
                        <td className="py-2.5 pr-4 font-semibold text-[#131B2E]">
                          {j.hari}
                        </td>
                        <td className="py-2.5 pr-4 font-semibold text-[#00288E]">
                          {j.jam_mulai} – {j.jam_selesai} WIB
                        </td>
                        <td className="py-2.5 text-[#444653]">
                          {j.mata_kuliah || "Perkuliahan Rutin"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
