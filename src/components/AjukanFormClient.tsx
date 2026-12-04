"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileUp,
  Loader2,
  Send,
  ShieldAlert,
} from "lucide-react";
import type { RoomSlotItem } from "@/lib/scheduling";
import { transaksiBaseSchema } from "@/lib/validations";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input, Select, Textarea } from "./ui/input";

export interface AjukanAsetOption {
  id_aset: number;
  nama_aset: string;
  kapasitas_jumlah: number;
  kondisi: string;
  status: string;
  gedung: { nama_gedung: string };
  kategori: { nama_kategori: string };
}

interface AjukanFormClientProps {
  asets: AjukanAsetOption[];
  defaultDate: string;
  initialAsetId?: number;
  initialJenis?: string;
  initialTgl?: string;
  initialJamMulai?: string;
  initialJamSelesai?: string;
}

export function AjukanFormClient({
  asets,
  defaultDate,
  initialAsetId,
  initialJenis,
  initialTgl,
  initialJamMulai,
  initialJamSelesai,
}: AjukanFormClientProps) {
  const router = useRouter();

  const resolvedInitialAset = React.useMemo(() => {
    if (initialAsetId) {
      const found = asets.find((a) => a.id_aset === initialAsetId);
      if (found) return found;
    }
    if (initialJenis === "peminjaman") {
      return (
        asets.find((a) => a.kategori.nama_kategori.toLowerCase() === "barang") ||
        asets[0]
      );
    }
    if (initialJenis === "booking") {
      return (
        asets.find((a) => a.kategori.nama_kategori.toLowerCase() === "ruangan") ||
        asets[0]
      );
    }
    return asets[0];
  }, [asets, initialAsetId, initialJenis]);

  const [idAset, setIdAset] = React.useState<string>(
    resolvedInitialAset ? String(resolvedInitialAset.id_aset) : ""
  );
  const [tglMulai, setTglMulai] = React.useState(initialTgl || defaultDate);
  const [jamMulai, setJamMulai] = React.useState(initialJamMulai || "09:00");
  const [tglSelesai, setTglSelesai] = React.useState(initialTgl || defaultDate);
  const [jamSelesai, setJamSelesai] = React.useState(initialJamSelesai || "11:00");
  const [jumlah, setJumlah] = React.useState("1");
  const [keperluan, setKeperluan] = React.useState("");
  const [lampiranPath, setLampiranPath] = React.useState("");
  const [lampiranName, setLampiranName] = React.useState("");

  const [uploading, setUploading] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState("");
  const [previewResult, setPreviewResult] = React.useState<{
    available: boolean;
    message: string;
  } | null>(null);
  const [slots, setSlots] = React.useState<RoomSlotItem[]>([]);
  const [hariLabel, setHariLabel] = React.useState("");

  const selectedAset = React.useMemo(
    () => asets.find((a) => String(a.id_aset) === idAset),
    [asets, idAset]
  );

  const isRuangan =
    selectedAset?.kategori.nama_kategori.toLowerCase() === "ruangan";

  React.useEffect(() => {
    if (!selectedAset || !tglMulai) return;
    let active = true;
    fetch(`/api/aset/${selectedAset.id_aset}/slots?date=${tglMulai}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setHariLabel(data.hari || "");
        if (data.kategori === "Ruangan") {
          setSlots(data.slots || []);
        } else {
          setSlots([]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedAset, tglMulai]);

  React.useEffect(() => {
    if (!idAset || !tglMulai || !jamMulai || !tglSelesai || !jamSelesai) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/transaksi/cek-bentrok", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id_aset: Number(idAset),
            tgl_mulai: tglMulai,
            jam_mulai: jamMulai,
            tgl_selesai: tglSelesai,
            jam_selesai: jamSelesai,
            jumlah: isRuangan ? 1 : Number(jumlah || 1),
          }),
        });
        const data = await res.json();
        if (data.ready) {
          setPreviewResult({
            available: Boolean(data.available),
            message: data.message,
          });
        }
      } catch {
        // Abaikan error network preview
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [idAset, tglMulai, jamMulai, tglSelesai, jamSelesai, jumlah, isRuangan]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

    const allowedExt = [".pdf", ".docx", ".jpg", ".jpeg", ".png"];
    const lower = file.name.toLowerCase();
    if (!allowedExt.some((ext) => lower.endsWith(ext))) {
      setError("Format file tidak didukung. Gunakan PDF, DOCX, JPG, atau PNG.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran file melebihi batas maksimal 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengunggah file.");
        return;
      }
      const uploadedUrl = data.url || data.path;
      if (!uploadedUrl) {
        setError("URL file hasil unggahan tidak ditemukan.");
        return;
      }
      setLampiranPath(uploadedUrl);
      setLampiranName(file.name);
    } catch {
      setError("Gagal mengunggah surat permohonan.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const payload = {
      id_aset: Number(idAset),
      tgl_mulai: tglMulai,
      jam_mulai: jamMulai,
      tgl_selesai: tglSelesai,
      jam_selesai: jamSelesai,
      jumlah: isRuangan ? 1 : Number(jumlah),
      keperluan,
      lampiran: lampiranPath,
    };

    const parsed = transaksiBaseSchema.safeParse(payload);
    if (!parsed.success) {
      setError(
        parsed.error.errors[0]?.message || "Periksa kembali isian formulir Anda."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/transaksi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Pengajuan gagal dikirim.");
        return;
      }

      router.push("/riwayat?submitted=1");
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi ke server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start font-hanken">
      {/* Formulir Pengajuan */}
      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle className="text-xl">
            Formulir {isRuangan ? "Booking Ruangan" : "Peminjaman Barang"}
          </CardTitle>
          <CardDescription>
            Lengkapi jadwal, keperluan, dan lampiran surat permohonan resmi FST.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-[8px] border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#131B2E]">
                Pilih Ruangan atau Barang
              </label>
              <Select
                value={idAset}
                onChange={(e) => {
                  setIdAset(e.target.value);
                  setJumlah("1");
                }}
              >
                {asets.map((a) => (
                  <option key={a.id_aset} value={String(a.id_aset)}>
                    [{a.kategori.nama_kategori}] {a.nama_aset} —{" "}
                    {a.gedung.nama_gedung} (
                    {a.kategori.nama_kategori.toLowerCase() === "ruangan"
                      ? `${a.kapasitas_jumlah} kursi`
                      : `${a.kapasitas_jumlah} unit`}
                    )
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#131B2E]">
                  Tanggal Mulai
                </label>
                <Input
                  type="date"
                  value={tglMulai}
                  onChange={(e) => {
                    setTglMulai(e.target.value);
                    if (e.target.value > tglSelesai) {
                      setTglSelesai(e.target.value);
                    }
                  }}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#131B2E]">
                  Jam Mulai
                </label>
                <Input
                  type="time"
                  value={jamMulai}
                  onChange={(e) => setJamMulai(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#131B2E]">
                  Tanggal Selesai
                </label>
                <Input
                  type="date"
                  value={tglSelesai}
                  onChange={(e) => setTglSelesai(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#131B2E]">
                  Jam Selesai
                </label>
                <Input
                  type="time"
                  value={jamSelesai}
                  onChange={(e) => setJamSelesai(e.target.value)}
                  required
                />
              </div>
            </div>

            {!isRuangan && (
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#131B2E]">
                  Jumlah Unit Dipinjam (Stok total:{" "}
                  {selectedAset?.kapasitas_jumlah ?? 1})
                </label>
                <Input
                  type="number"
                  min={1}
                  max={selectedAset?.kapasitas_jumlah ?? 99}
                  value={jumlah}
                  onChange={(e) => setJumlah(e.target.value)}
                  required
                />
              </div>
            )}

            {/* Preview Status Bentrok / Stok */}
            {previewResult && (
              <div
                className={`flex items-start gap-2.5 rounded-[8px] border p-3.5 text-sm ${
                  previewResult.available
                    ? "border-[#006C49]/25 bg-[rgba(108,248,187,0.2)] text-[#00714D]"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {previewResult.available ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#006C49]" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                )}
                <span>{previewResult.message}</span>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#131B2E]">
                Keperluan / Nama Kegiatan
              </label>
              <Textarea
                value={keperluan}
                onChange={(e) => setKeperluan(e.target.value)}
                placeholder="Contoh: Seminar Nasional Teknologi Informasi HMJ TI FST"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#131B2E]">
                Upload Surat Permohonan (PDF, DOCX, JPG, PNG • Maks 5 MB)
              </label>
              <div className="rounded-[8px] border border-dashed border-[#CBD5E1] bg-[#F2F3FF] p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <input
                    type="file"
                    accept=".pdf,.docx,.jpg,.jpeg,.png"
                    onChange={handleFileUpload}
                    className="text-xs text-[#444653] file:mr-3 file:rounded-[8px] file:border-0 file:bg-[#00288E] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#001f70] cursor-pointer"
                  />
                  {uploading && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00288E]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Mengunggah...
                    </span>
                  )}
                </div>
                {lampiranPath && (
                  <div className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-[#00714D]">
                    <FileUp className="h-4 w-4 shrink-0" />
                    <a
                      href={lampiranPath}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate underline hover:text-[#004d34]"
                    >
                      Terunggah: {lampiranName || lampiranPath}
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button
                type="submit"
                size="lg"
                className="flex-1"
                disabled={submitting || uploading}
              >
                <Send className="h-4 w-4" />
                {submitting ? "Mengirim Pengajuan..." : "Kirim Pengajuan"}
              </Button>
              <Link href={isRuangan ? "/katalog?tab=ruangan" : "/katalog?tab=barang"}>
                <Button type="button" variant="outline" size="lg">
                  Batal
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Panel Samping: Slot Kosong Ruangan atau Panduan */}
      <div className="lg:col-span-5 space-y-5">
        {isRuangan ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarClock className="h-5 w-5 text-[#00288E]" />
                Slot Waktu {selectedAset?.nama_aset}
              </CardTitle>
              <CardDescription>
                Hari: <strong>{hariLabel || "-"}</strong> ({tglMulai}). Klik slot{" "}
                <strong className="text-[#00714D]">Kosong</strong> untuk mengisi
                jam otomatis.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {slots.map((s) => {
                  const isKosong = s.status === "Kosong";
                  return (
                    <button
                      key={s.jam_mulai}
                      type="button"
                      disabled={!isKosong}
                      onClick={() => {
                        setJamMulai(s.jam_mulai);
                        setJamSelesai(s.jam_selesai);
                        setTglSelesai(tglMulai);
                      }}
                      className={`rounded-[8px] border p-2.5 text-left text-xs transition-all ${
                        isKosong
                          ? "border-[#006C49]/25 bg-[rgba(108,248,187,0.16)] hover:border-[#006C49] cursor-pointer"
                          : "border-[#E2E8F0] bg-[#F2F3FF] opacity-80"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 font-bold text-[#131B2E]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-[#00288E]" />
                          {s.jam_mulai}–{s.jam_selesai}
                        </span>
                        <Badge
                          variant={
                            s.status === "Kosong"
                              ? "default"
                              : s.status === "Menunggu"
                                ? "amber"
                                : s.status === "Disetujui"
                                  ? "destructive"
                                  : "secondary"
                          }
                          className="text-[10px] px-1.5"
                        >
                          {s.status}
                        </Badge>
                      </div>
                      <p className="mt-1 truncate text-[11px] text-[#444653]">
                        {s.keterangan}
                      </p>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-[#E2E8F0] bg-[#F2F3FF]">
            <CardHeader>
              <CardTitle className="text-base text-[#00288E]">
                Informasi Peminjaman Barang
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-[#444653]">
              <p>
                • Barang terpilih: <strong>{selectedAset?.nama_aset}</strong>
              </p>
              <p>
                • Lokasi pengambilan:{" "}
                <strong>{selectedAset?.gedung.nama_gedung}</strong>
              </p>
              <p>
                • Stok total terdaftar:{" "}
                <strong>{selectedAset?.kapasitas_jumlah} unit</strong>
              </p>
              <p>
                • Status transaksi tetap <strong>Disetujui</strong> hingga barang
                dikembalikan dan dicatat kondisinya oleh Admin Sarana.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
