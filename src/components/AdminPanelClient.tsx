"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Package,
  PackageCheck,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { formatTanggalId } from "@/lib/utils";
import { Badge, getStatusBadgeVariant } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Dialog } from "./ui/dialog";
import { Input, Select, Textarea } from "./ui/input";

interface AdminPanelProps {
  initialTransaksi: Array<{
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
    user: { id_user: number; nama: string; email: string; program_studi: string };
    aset: {
      id_aset: number;
      nama_aset: string;
      gedung: { nama_gedung: string };
      kategori: { nama_kategori: string };
    };
    pengembalian: {
      id_pengembalian: number;
      tgl_kembali: string;
      kondisi_kembali: "baik" | "rusak";
      catatan: string | null;
    } | null;
  }>;
  initialGedung: Array<{
    id_gedung: number;
    nama_gedung: string;
    lokasi: string;
    _count: { aset: number };
  }>;
  initialKategori: Array<{
    id_kategori: number;
    nama_kategori: string;
    _count: { aset: number };
  }>;
  initialAset: Array<{
    id_aset: number;
    id_gedung: number;
    id_kategori: number;
    nama_aset: string;
    kapasitas_jumlah: number;
    kondisi: string;
    status: string;
    gambar?: string | null;
    gedung: { nama_gedung: string };
    kategori: { nama_kategori: string };
  }>;
  initialJadwal: Array<{
    id_jadwal: number;
    id_aset: number;
    hari: string;
    jam_mulai: string;
    jam_selesai: string;
    mata_kuliah: string | null;
    aset: { nama_aset: string; gedung: { nama_gedung: string } };
  }>;
  initialUsers: Array<{
    id_user: number;
    nama: string;
    email: string;
    role: "peminjam" | "admin_sarana";
    program_studi: string;
    no_hp: string;
  }>;
  defaultDate: string;
}

type AdminTab =
  | "persetujuan"
  | "pengembalian"
  | "aset"
  | "gedung"
  | "jadwal"
  | "users";

export function AdminPanelClient({
  initialTransaksi,
  initialGedung,
  initialKategori,
  initialAset,
  initialJadwal,
  initialUsers,
  defaultDate,
}: AdminPanelProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<AdminTab>("persetujuan");
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [busy, setBusy] = React.useState(false);

  const [approvalModal, setApprovalModal] = React.useState<{
    id_transaksi: number;
    action: "Disetujui" | "Ditolak";
    nama_aset: string;
    pemohon: string;
  } | null>(null);
  const [catatanAdmin, setCatatanAdmin] = React.useState("");

  const [returnModal, setReturnModal] = React.useState<{
    id_transaksi: number;
    nama_aset: string;
    pemohon: string;
    jumlah: number;
  } | null>(null);
  const [returnForm, setReturnForm] = React.useState({
    tgl_kembali: defaultDate,
    kondisi_kembali: "baik" as "baik" | "rusak",
    catatan: "",
    perbarui_kondisi_aset: true,
  });

  const [asetModal, setAsetModal] = React.useState<{
    mode: "create" | "edit";
    id_aset?: number;
  } | null>(null);
  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [asetForm, setAsetForm] = React.useState({
    id_gedung: String(initialGedung[0]?.id_gedung ?? ""),
    id_kategori: String(initialKategori[0]?.id_kategori ?? ""),
    nama_aset: "",
    kapasitas_jumlah: "1",
    kondisi: "Baik",
    status: "Tersedia",
    gambar: "",
  });

  const [gedungModal, setGedungModal] = React.useState<{
    mode: "create" | "edit";
    id_gedung?: number;
  } | null>(null);
  const [gedungForm, setGedungForm] = React.useState({ nama_gedung: "", lokasi: "" });

  const [kategoriNama, setKategoriNama] = React.useState("");

  const ruanganOnly = React.useMemo(
    () =>
      initialAset.filter(
        (a) => a.kategori.nama_kategori.toLowerCase() === "ruangan"
      ),
    [initialAset]
  );
  const [jadwalModal, setJadwalModal] = React.useState<{
    mode: "create" | "edit";
    id_jadwal?: number;
  } | null>(null);
  const [jadwalForm, setJadwalForm] = React.useState({
    id_aset: String(ruanganOnly[0]?.id_aset ?? ""),
    hari: "Senin",
    jam_mulai: "08:00",
    jam_selesai: "10:00",
    mata_kuliah: "",
  });

  const [userModal, setUserModal] = React.useState<{
    mode: "create" | "edit";
    id_user?: number;
  } | null>(null);
  const [userForm, setUserForm] = React.useState({
    nama: "",
    email: "",
    password: "",
    role: "peminjam" as "peminjam" | "admin_sarana",
    program_studi: "Teknologi Informasi",
    no_hp: "",
  });

  function showMessage(type: "success" | "error", text: string) {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 6000);
  }

  async function handleAsetImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        showMessage("error", data.error || "Gagal mengunggah gambar aset.");
        return;
      }
      const uploadedUrl = data.url || data.path;
      if (!uploadedUrl) {
        showMessage("error", "URL gambar hasil unggahan tidak ditemukan.");
        return;
      }
      setAsetForm((prev) => ({ ...prev, gambar: uploadedUrl }));
      showMessage("success", "Gambar aset berhasil diunggah.");
    } catch {
      showMessage("error", "Gagal mengunggah gambar aset.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function runAction(
    url: string,
    method: string,
    body?: unknown,
    successText?: string
  ) {
    setBusy(true);
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json();
      if (!res.ok) {
        showMessage("error", data.error || "Tindakan gagal diproses.");
        return false;
      }
      showMessage("success", successText || data.message || "Berhasil disimpan.");
      router.refresh();
      return true;
    } catch {
      showMessage("error", "Gangguan koneksi ke server.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  const menungguList = initialTransaksi.filter((t) => t.status === "Menunggu");
  const bookingAktifList = initialTransaksi.filter(
    (t) => t.jenis === "booking" && t.status === "Disetujui"
  );
  const barangBelumKembali = initialTransaksi.filter(
    (t) => t.jenis === "peminjaman" && t.status === "Disetujui" && !t.pengembalian
  );
  const riwayatPengembalian = initialTransaksi.filter(
    (t) => t.jenis === "peminjaman" && t.pengembalian
  );

  const tabs: Array<{ id: AdminTab; label: string; count?: number }> = [
    { id: "persetujuan", label: "Persetujuan", count: menungguList.length },
    { id: "pengembalian", label: "Pengembalian Barang", count: barangBelumKembali.length },
    { id: "aset", label: "Aset", count: initialAset.length },
    { id: "gedung", label: "Gedung & Kategori" },
    { id: "jadwal", label: "Jadwal Kuliah", count: initialJadwal.length },
    { id: "users", label: "Pengguna", count: initialUsers.length },
  ];

  return (
    <div className="space-y-6 font-hanken">
      {feedback && (
        <div
          className={`flex items-start gap-2.5 rounded-[8px] border p-4 text-sm ${
            feedback.type === "success"
              ? "border-[#006C49]/25 bg-[rgba(108,248,187,0.2)] text-[#00714D]"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 rounded-[8px] px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#00288E] text-white shadow-xs"
                : "bg-white text-[#444653] border border-[#E2E8F0] hover:bg-[#F2F3FF]"
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === tab.id
                    ? "bg-white/20 text-white"
                    : "bg-[#EAEDFF] text-[#00288E]"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: PERSETUJUAN */}
      {activeTab === "persetujuan" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Antrean Pengajuan Menunggu Persetujuan</CardTitle>
              <CardDescription>
                Tinjau surat permohonan lalu Setujui atau Tolak (wajib menyertakan alasan).
              </CardDescription>
            </CardHeader>
            <CardContent>
              {menungguList.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#757684]">
                  Tidak ada pengajuan berstatus Menunggu saat ini.
                </p>
              ) : (
                <div className="space-y-3">
                  {menungguList.map((tx) => (
                    <div
                      key={tx.id_transaksi}
                      className="flex flex-col gap-4 rounded-[8px] border border-[#E2E8F0] bg-[#FAF8FF] p-4 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={tx.jenis === "booking" ? "blue" : "secondary"}>
                            {tx.jenis === "booking"
                              ? "Booking Ruangan"
                              : `Pinjam Barang (${tx.jumlah} unit)`}
                          </Badge>
                          <Badge variant="amber">Menunggu</Badge>
                          <span className="text-xs text-[#757684]">
                            #{tx.id_transaksi}
                          </span>
                        </div>
                        <h4 className="font-manrope font-bold text-[#131B2E]">
                          {tx.aset.nama_aset} —{" "}
                          <span className="font-normal text-[#444653]">
                            {tx.aset.gedung.nama_gedung}
                          </span>
                        </h4>
                        <p className="text-sm text-[#131B2E]">{tx.keperluan}</p>
                        <p className="text-xs text-[#444653]">
                          Pemohon: <strong>{tx.user.nama}</strong> ({tx.user.program_studi}) •{" "}
                          {formatTanggalId(tx.tgl_mulai)} ({tx.jam_mulai}) s.d.{" "}
                          {formatTanggalId(tx.tgl_selesai)} ({tx.jam_selesai})
                        </p>
                        {tx.lampiran ? (
                          <a
                            href={tx.lampiran}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#00288E] hover:underline"
                          >
                            Buka Surat Permohonan <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-xs text-[#757684]">
                            Tanpa lampiran
                          </span>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            setCatatanAdmin("");
                            setApprovalModal({
                              id_transaksi: tx.id_transaksi,
                              action: "Disetujui",
                              nama_aset: tx.aset.nama_aset,
                              pemohon: tx.user.nama,
                            });
                          }}
                        >
                          <Check className="h-4 w-4" />
                          Setujui
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setCatatanAdmin("");
                            setApprovalModal({
                              id_transaksi: tx.id_transaksi,
                              action: "Ditolak",
                              nama_aset: tx.aset.nama_aset,
                              pemohon: tx.user.nama,
                            });
                          }}
                        >
                          <X className="h-4 w-4" />
                          Tolak
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {bookingAktifList.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Booking Ruangan Aktif (Disetujui)
                </CardTitle>
                <CardDescription>
                  Booking ruangan otomatis selesai saat jam berakhir, atau dapat ditandai selesai manual setelah acara usai.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {bookingAktifList.map((tx) => (
                  <div
                    key={tx.id_transaksi}
                    className="flex flex-col gap-2 rounded-[8px] border border-[#E2E8F0] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-semibold text-[#131B2E]">
                        {tx.aset.nama_aset} — {tx.user.nama}
                      </p>
                      <p className="text-xs text-[#444653]">
                        {formatTanggalId(tx.tgl_mulai)} {tx.jam_mulai}–{tx.jam_selesai} •{" "}
                        {tx.keperluan}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          `/api/transaksi/${tx.id_transaksi}/status`,
                          "PATCH",
                          {
                            status: "Selesai",
                            catatan_admin: tx.catatan_admin || "Acara selesai",
                          },
                          "Booking ruangan ditandai Selesai."
                        )
                      }
                    >
                      Tandai Selesai
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* TAB 2: PENGEMBALIAN BARANG */}
      {activeTab === "pengembalian" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PackageCheck className="h-5 w-5 text-[#00288E]" />
                Pencatatan Pengembalian Barang
              </CardTitle>
              <CardDescription>
                Peminjaman barang berstatus Disetujui hanya berubah menjadi Selesai setelah pengembalian dicatat.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {barangBelumKembali.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#757684]">
                  Tidak ada barang yang sedang dipinjam dan belum dikembalikan.
                </p>
              ) : (
                <div className="space-y-3">
                  {barangBelumKembali.map((tx) => (
                    <div
                      key={tx.id_transaksi}
                      className="flex flex-col gap-3 rounded-[8px] border border-[#DAE2FD] bg-[#F2F3FF] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant="blue">{tx.jumlah} Unit</Badge>
                          <Badge variant="default">Sedang Dipinjam</Badge>
                        </div>
                        <h4 className="font-manrope mt-1 font-bold text-[#131B2E]">
                          {tx.aset.nama_aset}
                        </h4>
                        <p className="text-xs text-[#444653]">
                          Peminjam: <strong>{tx.user.nama}</strong> ({tx.user.program_studi})
                        </p>
                        <p className="text-xs text-[#757684]">
                          Jadwal: {formatTanggalId(tx.tgl_mulai)} ({tx.jam_mulai}) s.d.{" "}
                          {formatTanggalId(tx.tgl_selesai)} ({tx.jam_selesai})
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          setReturnForm({
                            tgl_kembali: defaultDate,
                            kondisi_kembali: "baik",
                            catatan: "",
                            perbarui_kondisi_aset: true,
                          });
                          setReturnModal({
                            id_transaksi: tx.id_transaksi,
                            nama_aset: tx.aset.nama_aset,
                            pemohon: tx.user.nama,
                            jumlah: tx.jumlah,
                          });
                        }}
                      >
                        Catat Pengembalian
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Riwayat Pengembalian Tercatat</CardTitle>
            </CardHeader>
            <CardContent>
              {riwayatPengembalian.length === 0 ? (
                <p className="text-sm text-[#757684]">Belum ada data pengembalian.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] text-xs uppercase text-[#757684]">
                        <th className="py-2 pr-4">Barang</th>
                        <th className="py-2 pr-4">Peminjam</th>
                        <th className="py-2 pr-4">Tgl Kembali</th>
                        <th className="py-2 pr-4">Kondisi</th>
                        <th className="py-2">Catatan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F2F3FF]">
                      {riwayatPengembalian.map((tx) => (
                        <tr key={tx.id_transaksi}>
                          <td className="py-2.5 pr-4 font-semibold">
                            {tx.aset.nama_aset} ({tx.jumlah})
                          </td>
                          <td className="py-2.5 pr-4">{tx.user.nama}</td>
                          <td className="py-2.5 pr-4">
                            {formatTanggalId(tx.pengembalian!.tgl_kembali)}
                          </td>
                          <td className="py-2.5 pr-4">
                            <Badge
                              variant={getStatusBadgeVariant(
                                tx.pengembalian!.kondisi_kembali
                              )}
                            >
                              {tx.pengembalian!.kondisi_kembali}
                            </Badge>
                          </td>
                          <td className="py-2.5 text-[#444653]">
                            {tx.pengembalian!.catatan || "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 3: CRUD ASET */}
      {activeTab === "aset" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-[#00288E]" />
                Manajemen Aset Ruangan &amp; Barang
              </CardTitle>
              <CardDescription>
                Tambah, ubah, atau hapus data inventaris FST.
              </CardDescription>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setAsetForm({
                  id_gedung: String(initialGedung[0]?.id_gedung ?? ""),
                  id_kategori: String(initialKategori[0]?.id_kategori ?? ""),
                  nama_aset: "",
                  kapasitas_jumlah: "1",
                  kondisi: "Baik",
                  status: "Tersedia",
                  gambar: "",
                });
                setAsetModal({ mode: "create" });
              }}
            >
              <Plus className="h-4 w-4" />
              Tambah Aset
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs uppercase text-[#757684]">
                  <th className="py-2.5 pr-4">Nama Aset</th>
                  <th className="py-2.5 pr-4">Kategori</th>
                  <th className="py-2.5 pr-4">Gedung</th>
                  <th className="py-2.5 pr-4">Kapasitas/Stok</th>
                  <th className="py-2.5 pr-4">Kondisi</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F3FF]">
                {initialAset.map((a) => (
                  <tr key={a.id_aset}>
                    <td className="py-3 pr-4 font-semibold text-[#131B2E]">
                      <div className="flex items-center gap-2.5">
                        {a.gambar ? (
                          <img
                            src={a.gambar}
                            alt={a.nama_aset}
                            className="h-9 w-9 shrink-0 rounded-[6px] border border-[#E2E8F0] object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-[#E2E8F0] bg-[#F2F3FF] text-[10px] font-bold text-[#757684]">
                            IMG
                          </div>
                        )}
                        <span>{a.nama_aset}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4">{a.kategori.nama_kategori}</td>
                    <td className="py-3 pr-4 text-[#444653]">{a.gedung.nama_gedung}</td>
                    <td className="py-3 pr-4 font-medium">{a.kapasitas_jumlah}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={getStatusBadgeVariant(a.kondisi)}>
                        {a.kondisi}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={getStatusBadgeVariant(a.status)}>
                        {a.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => {
                            setAsetForm({
                              id_gedung: String(a.id_gedung),
                              id_kategori: String(a.id_kategori),
                              nama_aset: a.nama_aset,
                              kapasitas_jumlah: String(a.kapasitas_jumlah),
                              kondisi: a.kondisi,
                              status: a.status,
                              gambar: a.gambar || "",
                            });
                            setAsetModal({ mode: "edit", id_aset: a.id_aset });
                          }}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="destructive"
                          disabled={busy}
                          onClick={() =>
                            runAction(
                              `/api/admin/aset/${a.id_aset}`,
                              "DELETE",
                              undefined,
                              "Aset berhasil dihapus."
                            )
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* TAB 4: GEDUNG & KATEGORI */}
      {activeTab === "gedung" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-8">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-[#00288E]" />
                  Data Gedung FST
                </CardTitle>
              </div>
              <Button
                size="sm"
                onClick={() => {
                  setGedungForm({ nama_gedung: "", lokasi: "" });
                  setGedungModal({ mode: "create" });
                }}
              >
                <Plus className="h-4 w-4" />
                Tambah Gedung
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {initialGedung.map((g) => (
                <div
                  key={g.id_gedung}
                  className="flex flex-col gap-2 rounded-[8px] border border-[#E2E8F0] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <h4 className="font-bold text-[#131B2E]">{g.nama_gedung}</h4>
                    <p className="text-xs text-[#757684]">{g.lokasi}</p>
                    <Badge variant="blue" className="mt-1.5">
                      {g._count.aset} Aset
                    </Badge>
                  </div>
                  <div className="flex gap-1.5">
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => {
                        setGedungForm({
                          nama_gedung: g.nama_gedung,
                          lokasi: g.lokasi,
                        });
                        setGedungModal({ mode: "edit", id_gedung: g.id_gedung });
                      }}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="destructive"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          `/api/admin/gedung/${g.id_gedung}`,
                          "DELETE",
                          undefined,
                          "Gedung berhasil dihapus."
                        )
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle className="text-base">Kategori Aset</CardTitle>
              <CardDescription>Nilai utama: Ruangan dan Barang.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {initialKategori.map((k) => (
                  <div
                    key={k.id_kategori}
                    className="flex items-center justify-between rounded-[8px] border border-[#E2E8F0] px-3 py-2 text-sm"
                  >
                    <span className="font-semibold">{k.nama_kategori}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{k._count.aset} aset</Badge>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            `/api/admin/kategori/${k.id_kategori}`,
                            "DELETE",
                            undefined,
                            "Kategori dihapus."
                          )
                        }
                        className="text-red-500 hover:text-red-700 cursor-pointer"
                        title="Hapus kategori"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await runAction(
                    "/api/admin/kategori",
                    "POST",
                    { nama_kategori: kategoriNama },
                    "Kategori ditambahkan."
                  );
                  if (ok) setKategoriNama("");
                }}
                className="flex gap-2"
              >
                <Input
                  value={kategoriNama}
                  onChange={(e) => setKategoriNama(e.target.value)}
                  placeholder="Kategori baru..."
                  required
                />
                <Button type="submit" size="sm" disabled={busy}>
                  Tambah
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 5: JADWAL KULIAH */}
      {activeTab === "jadwal" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-[#00288E]" />
                Jadwal Kuliah Rutin Ruangan
              </CardTitle>
              <CardDescription>
                Jadwal ini otomatis diblokir agar pengajuan booking ruangan tidak bentrok.
              </CardDescription>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setJadwalForm({
                  id_aset: String(ruanganOnly[0]?.id_aset ?? ""),
                  hari: "Senin",
                  jam_mulai: "08:00",
                  jam_selesai: "10:00",
                  mata_kuliah: "",
                });
                setJadwalModal({ mode: "create" });
              }}
            >
              <Plus className="h-4 w-4" />
              Tambah Jadwal
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs uppercase text-[#757684]">
                  <th className="py-2.5 pr-4">Ruangan</th>
                  <th className="py-2.5 pr-4">Hari</th>
                  <th className="py-2.5 pr-4">Jam</th>
                  <th className="py-2.5 pr-4">Mata Kuliah</th>
                  <th className="py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F3FF]">
                {initialJadwal.map((j) => (
                  <tr key={j.id_jadwal}>
                    <td className="py-3 pr-4 font-semibold">{j.aset.nama_aset}</td>
                    <td className="py-3 pr-4">{j.hari}</td>
                    <td className="py-3 pr-4 font-semibold text-[#00288E]">
                      {j.jam_mulai} – {j.jam_selesai}
                    </td>
                    <td className="py-3 pr-4 text-[#444653]">
                      {j.mata_kuliah || "-"}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => {
                            setJadwalForm({
                              id_aset: String(j.id_aset),
                              hari: j.hari,
                              jam_mulai: j.jam_mulai,
                              jam_selesai: j.jam_selesai,
                              mata_kuliah: j.mata_kuliah || "",
                            });
                            setJadwalModal({ mode: "edit", id_jadwal: j.id_jadwal });
                          }}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="destructive"
                          disabled={busy}
                          onClick={() =>
                            runAction(
                              `/api/admin/jadwal/${j.id_jadwal}`,
                              "DELETE",
                              undefined,
                              "Jadwal kuliah dihapus."
                            )
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* TAB 6: KELOLA PENGGUNA */}
      {activeTab === "users" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#00288E]" />
                Manajemen Pengguna &amp; Hak Akses
              </CardTitle>
              <CardDescription>
                Kelola akun peminjam (mahasiswa) dan petugas admin sarana.
              </CardDescription>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setUserForm({
                  nama: "",
                  email: "",
                  password: "",
                  role: "peminjam",
                  program_studi: "Teknologi Informasi",
                  no_hp: "",
                });
                setUserModal({ mode: "create" });
              }}
            >
              <Plus className="h-4 w-4" />
              Tambah Pengguna
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs uppercase text-[#757684]">
                  <th className="py-2.5 pr-4">Nama</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Prodi / Unit</th>
                  <th className="py-2.5 pr-4">No HP</th>
                  <th className="py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F3FF]">
                {initialUsers.map((u) => (
                  <tr key={u.id_user}>
                    <td className="py-3 pr-4 font-semibold">{u.nama}</td>
                    <td className="py-3 pr-4 font-mono text-xs">{u.email}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={u.role === "admin_sarana" ? "blue" : "default"}>
                        {u.role}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-[#444653]">{u.program_studi}</td>
                    <td className="py-3 pr-4 text-[#444653]">{u.no_hp}</td>
                    <td className="py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => {
                            setUserForm({
                              nama: u.nama,
                              email: u.email,
                              password: "",
                              role: u.role,
                              program_studi: u.program_studi,
                              no_hp: u.no_hp,
                            });
                            setUserModal({ mode: "edit", id_user: u.id_user });
                          }}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="destructive"
                          disabled={busy}
                          onClick={() =>
                            runAction(
                              `/api/admin/users/${u.id_user}`,
                              "DELETE",
                              undefined,
                              "Pengguna dihapus."
                            )
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* DIALOGS */}
      <Dialog
        open={Boolean(approvalModal)}
        onClose={() => setApprovalModal(null)}
        title={
          approvalModal?.action === "Disetujui"
            ? "Setujui Pengajuan"
            : "Tolak Pengajuan"
        }
        description={`${approvalModal?.nama_aset} — Pemohon: ${approvalModal?.pemohon}`}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!approvalModal) return;
            const ok = await runAction(
              `/api/transaksi/${approvalModal.id_transaksi}/status`,
              "PATCH",
              {
                status: approvalModal.action,
                catatan_admin: catatanAdmin,
              }
            );
            if (ok) setApprovalModal(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#131B2E]">
              Catatan Admin{" "}
              {approvalModal?.action === "Ditolak" ? "(Wajib diisi)" : "(Opsional)"}
            </label>
            <Textarea
              value={catatanAdmin}
              onChange={(e) => setCatatanAdmin(e.target.value)}
              placeholder={
                approvalModal?.action === "Ditolak"
                  ? "Jelaskan alasan penolakan pengajuan..."
                  : "Instruksi pengambilan kunci/unit atau catatan tambahan..."
              }
              required={approvalModal?.action === "Ditolak"}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setApprovalModal(null)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant={approvalModal?.action === "Ditolak" ? "destructive" : "default"}
              disabled={busy}
            >
              {approvalModal?.action === "Disetujui" ? "Ya, Setujui" : "Tolak Pengajuan"}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(returnModal)}
        onClose={() => setReturnModal(null)}
        title="Pencatatan Pengembalian Barang"
        description={`${returnModal?.nama_aset} (${returnModal?.jumlah} unit) — ${returnModal?.pemohon}`}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!returnModal) return;
            const ok = await runAction(
              `/api/transaksi/${returnModal.id_transaksi}/pengembalian`,
              "POST",
              returnForm
            );
            if (ok) setReturnModal(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#131B2E]">
              Tanggal Kembali
            </label>
            <Input
              type="date"
              value={returnForm.tgl_kembali}
              onChange={(e) =>
                setReturnForm({ ...returnForm, tgl_kembali: e.target.value })
              }
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#131B2E]">
              Kondisi Barang Saat Dikembalikan
            </label>
            <Select
              value={returnForm.kondisi_kembali}
              onChange={(e) =>
                setReturnForm({
                  ...returnForm,
                  kondisi_kembali: e.target.value as "baik" | "rusak",
                })
              }
            >
              <option value="baik">Baik (Lengkap &amp; Berfungsi)</option>
              <option value="rusak">Rusak / Bermasalah</option>
            </Select>
          </div>

          {returnForm.kondisi_kembali === "rusak" && (
            <div className="rounded-[8px] border border-red-200 bg-red-50 p-3 text-xs text-red-800 space-y-2">
              <p className="font-semibold">
                Peringatan: Barang dilaporkan kembali dalam kondisi rusak.
              </p>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={returnForm.perbarui_kondisi_aset}
                  onChange={(e) =>
                    setReturnForm({
                      ...returnForm,
                      perbarui_kondisi_aset: e.target.checked,
                    })
                  }
                />
                <span>
                  Perbarui otomatis kondisi aset terkait menjadi &ldquo;Perlu Perawatan&rdquo;
                </span>
              </label>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-[#131B2E]">
              Catatan Pengembalian
            </label>
            <Textarea
              value={returnForm.catatan}
              onChange={(e) =>
                setReturnForm({ ...returnForm, catatan: e.target.value })
              }
              placeholder="Catatan kelengkapan aksesori atau detail kerusakan..."
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setReturnModal(null)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={busy}>
              Simpan Pengembalian
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(asetModal)}
        onClose={() => setAsetModal(null)}
        title={asetModal?.mode === "edit" ? "Ubah Data Aset" : "Tambah Aset Baru"}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!asetModal) return;
            const url =
              asetModal.mode === "edit"
                ? `/api/admin/aset/${asetModal.id_aset}`
                : "/api/admin/aset";
            const ok = await runAction(
              url,
              asetModal.mode === "edit" ? "PATCH" : "POST",
              {
                ...asetForm,
                id_gedung: Number(asetForm.id_gedung),
                id_kategori: Number(asetForm.id_kategori),
                kapasitas_jumlah: Number(asetForm.kapasitas_jumlah),
              }
            );
            if (ok) setAsetModal(null);
          }}
          className="space-y-3"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
              Nama Aset
            </label>
            <Input
              value={asetForm.nama_aset}
              onChange={(e) => setAsetForm({ ...asetForm, nama_aset: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
                Gedung
              </label>
              <Select
                value={asetForm.id_gedung}
                onChange={(e) => setAsetForm({ ...asetForm, id_gedung: e.target.value })}
              >
                {initialGedung.map((g) => (
                  <option key={g.id_gedung} value={String(g.id_gedung)}>
                    {g.nama_gedung}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
                Kategori
              </label>
              <Select
                value={asetForm.id_kategori}
                onChange={(e) =>
                  setAsetForm({ ...asetForm, id_kategori: e.target.value })
                }
              >
                {initialKategori.map((k) => (
                  <option key={k.id_kategori} value={String(k.id_kategori)}>
                    {k.nama_kategori}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
                Kapasitas/Stok
              </label>
              <Input
                type="number"
                min={1}
                value={asetForm.kapasitas_jumlah}
                onChange={(e) =>
                  setAsetForm({ ...asetForm, kapasitas_jumlah: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
                Kondisi
              </label>
              <Select
                value={asetForm.kondisi}
                onChange={(e) => setAsetForm({ ...asetForm, kondisi: e.target.value })}
              >
                <option value="Baik">Baik</option>
                <option value="Perlu Perawatan">Perlu Perawatan</option>
                <option value="Rusak">Rusak</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
                Status
              </label>
              <Select
                value={asetForm.status}
                onChange={(e) => setAsetForm({ ...asetForm, status: e.target.value })}
              >
                <option value="Tersedia">Tersedia</option>
                <option value="Dipinjam">Dipinjam</option>
                <option value="Tidak Tersedia">Tidak Tersedia</option>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#131B2E]">
              Gambar Aset (Upload JPG/PNG atau URL)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={handleAsetImageUpload}
                disabled={uploadingImage || busy}
                className="block w-full text-xs text-[#444653] file:mr-3 file:rounded-[6px] file:border-0 file:bg-[#EAEDFF] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#00288E] hover:file:bg-[#DCE2FF] cursor-pointer"
              />
              {uploadingImage && (
                <span className="shrink-0 text-xs font-medium text-[#00288E]">
                  Mengunggah...
                </span>
              )}
            </div>
            <Input
              placeholder="Atau masukkan URL gambar publik (https://...)"
              value={asetForm.gambar}
              onChange={(e) => setAsetForm({ ...asetForm, gambar: e.target.value })}
            />
            {asetForm.gambar && (
              <div className="flex items-center gap-3 rounded-[8px] border border-[#E2E8F0] bg-[#FAF8FF] p-2">
                <img
                  src={asetForm.gambar}
                  alt="Preview aset"
                  className="h-14 w-20 rounded-[6px] object-cover border border-[#E2E8F0]"
                />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-xs text-[#444653]">{asetForm.gambar}</p>
                  <button
                    type="button"
                    onClick={() => setAsetForm({ ...asetForm, gambar: "" })}
                    className="mt-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                  >
                    Hapus Gambar
                  </button>
                </div>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAsetModal(null)}>
              Batal
            </Button>
            <Button type="submit" disabled={busy || uploadingImage}>
              Simpan Aset
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(gedungModal)}
        onClose={() => setGedungModal(null)}
        title={gedungModal?.mode === "edit" ? "Ubah Data Gedung" : "Tambah Gedung Baru"}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!gedungModal) return;
            const url =
              gedungModal.mode === "edit"
                ? `/api/admin/gedung/${gedungModal.id_gedung}`
                : "/api/admin/gedung";
            const ok = await runAction(
              url,
              gedungModal.mode === "edit" ? "PATCH" : "POST",
              gedungForm
            );
            if (ok) setGedungModal(null);
          }}
          className="space-y-3"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
              Nama Gedung
            </label>
            <Input
              value={gedungForm.nama_gedung}
              onChange={(e) =>
                setGedungForm({ ...gedungForm, nama_gedung: e.target.value })
              }
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
              Lokasi
            </label>
            <Input
              value={gedungForm.lokasi}
              onChange={(e) => setGedungForm({ ...gedungForm, lokasi: e.target.value })}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setGedungModal(null)}>
              Batal
            </Button>
            <Button type="submit" disabled={busy}>
              Simpan Gedung
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(jadwalModal)}
        onClose={() => setJadwalModal(null)}
        title={jadwalModal?.mode === "edit" ? "Ubah Jadwal Kuliah" : "Tambah Jadwal Kuliah"}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!jadwalModal) return;
            const url =
              jadwalModal.mode === "edit"
                ? `/api/admin/jadwal/${jadwalModal.id_jadwal}`
                : "/api/admin/jadwal";
            const ok = await runAction(
              url,
              jadwalModal.mode === "edit" ? "PATCH" : "POST",
              { ...jadwalForm, id_aset: Number(jadwalForm.id_aset) }
            );
            if (ok) setJadwalModal(null);
          }}
          className="space-y-3"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
              Ruangan
            </label>
            <Select
              value={jadwalForm.id_aset}
              onChange={(e) => setJadwalForm({ ...jadwalForm, id_aset: e.target.value })}
            >
              {ruanganOnly.map((r) => (
                <option key={r.id_aset} value={String(r.id_aset)}>
                  {r.nama_aset} ({r.gedung.nama_gedung})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
              Hari
            </label>
            <Select
              value={jadwalForm.hari}
              onChange={(e) => setJadwalForm({ ...jadwalForm, hari: e.target.value })}
            >
              {["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"].map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
                Jam Mulai
              </label>
              <Input
                type="time"
                value={jadwalForm.jam_mulai}
                onChange={(e) =>
                  setJadwalForm({ ...jadwalForm, jam_mulai: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
                Jam Selesai
              </label>
              <Input
                type="time"
                value={jadwalForm.jam_selesai}
                onChange={(e) =>
                  setJadwalForm({ ...jadwalForm, jam_selesai: e.target.value })
                }
                required
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
              Mata Kuliah / Keterangan
            </label>
            <Input
              value={jadwalForm.mata_kuliah}
              onChange={(e) =>
                setJadwalForm({ ...jadwalForm, mata_kuliah: e.target.value })
              }
              placeholder="Contoh: Sistem Informasi Manajemen (TI-3A)"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setJadwalModal(null)}>
              Batal
            </Button>
            <Button type="submit" disabled={busy}>
              Simpan Jadwal
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(userModal)}
        onClose={() => setUserModal(null)}
        title={userModal?.mode === "edit" ? "Ubah Pengguna" : "Tambah Pengguna Baru"}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!userModal) return;
            const url =
              userModal.mode === "edit"
                ? `/api/admin/users/${userModal.id_user}`
                : "/api/admin/users";
            const ok = await runAction(
              url,
              userModal.mode === "edit" ? "PATCH" : "POST",
              userForm
            );
            if (ok) setUserModal(null);
          }}
          className="space-y-3"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
              Nama Lengkap
            </label>
            <Input
              value={userForm.nama}
              onChange={(e) => setUserForm({ ...userForm, nama: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
              Email
            </label>
            <Input
              type="email"
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
                Role
              </label>
              <Select
                value={userForm.role}
                onChange={(e) =>
                  setUserForm({
                    ...userForm,
                    role: e.target.value as "peminjam" | "admin_sarana",
                  })
                }
              >
                <option value="peminjam">peminjam (Mahasiswa)</option>
                <option value="admin_sarana">admin_sarana (Petugas Sarpras)</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
                No HP
              </label>
              <Input
                value={userForm.no_hp}
                onChange={(e) => setUserForm({ ...userForm, no_hp: e.target.value })}
                required
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
              Program Studi / Unit
            </label>
            <Input
              value={userForm.program_studi}
              onChange={(e) =>
                setUserForm({ ...userForm, program_studi: e.target.value })
              }
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#131B2E]">
              Password {userModal?.mode === "edit" ? "(Kosongkan jika tidak diubah)" : ""}
            </label>
            <Input
              type="password"
              value={userForm.password}
              onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
              required={userModal?.mode === "create"}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setUserModal(null)}>
              Batal
            </Button>
            <Button type="submit" disabled={busy}>
              Simpan Pengguna
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
