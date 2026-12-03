"use client";

import * as React from "react";
import {
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
} from "lucide-react";
import { formatTanggalId } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Dialog } from "./ui/dialog";
import { Select } from "./ui/input";

export interface KalenderEvent {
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
    nama_aset: string;
    id_gedung: number;
    id_kategori: number;
    gedung: { nama_gedung: string };
    kategori: { nama_kategori: string };
  };
}

interface KalenderClientProps {
  events: KalenderEvent[];
  gedungList: Array<{ id_gedung: number; nama_gedung: string }>;
  kategoriList: Array<{ id_kategori: number; nama_kategori: string }>;
  defaultDate: string;
}

type ViewMode = "month" | "week" | "day";

const NAMA_HARI_SINGKAT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseDateStr(str: string): Date {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function KalenderClient({
  events,
  gedungList,
  kategoriList,
  defaultDate,
}: KalenderClientProps) {
  const [viewMode, setViewMode] = React.useState<ViewMode>("month");
  const [cursorDate, setCursorDate] = React.useState<Date>(() =>
    parseDateStr(defaultDate)
  );
  const [gedungFilter, setGedungFilter] = React.useState("");
  const [kategoriFilter, setKategoriFilter] = React.useState("");
  const [selectedEvent, setSelectedEvent] = React.useState<KalenderEvent | null>(
    null
  );

  const filteredEvents = React.useMemo(() => {
    return events.filter((ev) => {
      if (gedungFilter && String(ev.aset.id_gedung) !== gedungFilter) return false;
      if (kategoriFilter && String(ev.aset.id_kategori) !== kategoriFilter)
        return false;
      return true;
    });
  }, [events, gedungFilter, kategoriFilter]);

  function eventsOnDate(dateStr: string) {
    return filteredEvents.filter(
      (ev) => ev.tgl_mulai <= dateStr && ev.tgl_selesai >= dateStr
    );
  }

  function shiftCursor(direction: -1 | 1) {
    const next = new Date(cursorDate);
    if (viewMode === "month") {
      next.setMonth(next.getMonth() + direction);
    } else if (viewMode === "week") {
      next.setDate(next.getDate() + direction * 7);
    } else {
      next.setDate(next.getDate() + direction);
    }
    setCursorDate(next);
  }

  const monthGrid = React.useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const startCell = new Date(year, month, 1 - startOffset);

    const cells: Date[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(startCell);
      d.setDate(startCell.getDate() + i);
      cells.push(d);
    }
    return cells;
  }, [cursorDate]);

  const weekGrid = React.useMemo(() => {
    const dayOfWeek = cursorDate.getDay();
    const sunday = new Date(cursorDate);
    sunday.setDate(cursorDate.getDate() - dayOfWeek);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      return d;
    });
  }, [cursorDate]);

  const headerTitle = React.useMemo(() => {
    if (viewMode === "month") {
      return `${NAMA_BULAN[cursorDate.getMonth()]} ${cursorDate.getFullYear()}`;
    }
    if (viewMode === "week") {
      return `${formatTanggalId(toDateStr(weekGrid[0]))} – ${formatTanggalId(toDateStr(weekGrid[6]))}`;
    }
    return formatTanggalId(toDateStr(cursorDate));
  }, [viewMode, cursorDate, weekGrid]);

  return (
    <div className="space-y-5 font-hanken">
      {/* Controls */}
      <Card>
        <CardContent className="p-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => shiftCursor(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCursorDate(parseDateStr(defaultDate))}
            >
              Hari Ini
            </Button>
            <Button variant="outline" size="icon" onClick={() => shiftCursor(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <h2 className="font-manrope ml-2 text-base font-bold text-[#131B2E] sm:text-lg">
              {headerTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Select
              value={gedungFilter}
              onChange={(e) => setGedungFilter(e.target.value)}
              className="w-44"
            >
              <option value="">Semua Gedung</option>
              {gedungList.map((g) => (
                <option key={g.id_gedung} value={String(g.id_gedung)}>
                  {g.nama_gedung}
                </option>
              ))}
            </Select>

            <Select
              value={kategoriFilter}
              onChange={(e) => setKategoriFilter(e.target.value)}
              className="w-36"
            >
              <option value="">Semua Kategori</option>
              {kategoriList.map((k) => (
                <option key={k.id_kategori} value={String(k.id_kategori)}>
                  {k.nama_kategori}
                </option>
              ))}
            </Select>

            <div className="inline-flex rounded-[8px] bg-[#EAEDFF] p-1">
              {(
                [
                  { id: "month", label: "Bulan" },
                  { id: "week", label: "Minggu" },
                  { id: "day", label: "Hari" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-[6px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    viewMode === tab.id
                      ? "bg-[#00288E] text-white shadow-xs"
                      : "text-[#444653] hover:text-[#131B2E]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#444653]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-[#00288E]" />
          Booking Ruangan (Disetujui)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-[#006C49]" />
          Peminjaman Barang (Disetujui)
        </span>
        <span className="text-[#757684]">
          • Total jadwal tampil: <strong>{filteredEvents.length}</strong>
        </span>
      </div>

      {/* Views */}
      {viewMode === "month" && (
        <Card className="overflow-hidden">
          <div className="grid grid-cols-7 border-b border-[#E2E8F0] bg-[#F2F3FF] text-center text-xs font-bold uppercase text-[#444653]">
            {NAMA_HARI_SINGKAT.map((h) => (
              <div key={h} className="py-2.5">
                {h}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 divide-x divide-y divide-[#E2E8F0]">
            {monthGrid.map((cellDate) => {
              const dateStr = toDateStr(cellDate);
              const isCurrentMonth = cellDate.getMonth() === cursorDate.getMonth();
              const isToday = dateStr === defaultDate;
              const dayEvents = eventsOnDate(dateStr);

              return (
                <div
                  key={dateStr}
                  className={`min-h-[104px] p-1.5 sm:p-2 ${
                    isCurrentMonth ? "bg-white" : "bg-[#FAF8FF] text-[#757684]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setCursorDate(cellDate);
                        setViewMode("day");
                      }}
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold cursor-pointer ${
                        isToday
                          ? "bg-[#00288E] text-white"
                          : "hover:bg-[#F2F3FF] text-[#131B2E]"
                      }`}
                    >
                      {cellDate.getDate()}
                    </button>
                  </div>

                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <button
                        key={ev.id_transaksi}
                        type="button"
                        onClick={() => setSelectedEvent(ev)}
                        className={`block w-full truncate rounded px-1.5 py-0.5 text-left text-[11px] font-medium cursor-pointer ${
                          ev.jenis === "booking"
                            ? "bg-[#DAE2FD] text-[#00288E] hover:bg-[#c5d3fc]"
                            : "bg-[rgba(108,248,187,0.35)] text-[#00714D] hover:bg-[rgba(108,248,187,0.55)]"
                        }`}
                      >
                        {ev.jam_mulai} {ev.aset.nama_aset}
                      </button>
                    ))}
                    {dayEvents.length > 3 && (
                      <button
                        type="button"
                        onClick={() => {
                          setCursorDate(cellDate);
                          setViewMode("day");
                        }}
                        className="text-[10px] font-semibold text-[#00288E] hover:underline cursor-pointer"
                      >
                        +{dayEvents.length - 3} lainnya
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {viewMode === "week" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
          {weekGrid.map((d) => {
            const dateStr = toDateStr(d);
            const dayEvents = eventsOnDate(dateStr);
            const isToday = dateStr === defaultDate;
            return (
              <Card
                key={dateStr}
                className={isToday ? "border-[#00288E] ring-1 ring-[#00288E]/30" : ""}
              >
                <CardHeader className="p-3 pb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#757684]">
                      {NAMA_HARI_SINGKAT[d.getDay()]}
                    </span>
                    <Badge variant={isToday ? "blue" : "secondary"}>
                      {d.getDate()} {NAMA_BULAN[d.getMonth()].slice(0, 3)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-3 pt-0 space-y-2">
                  {dayEvents.length === 0 ? (
                    <p className="py-4 text-center text-xs text-[#757684]">Kosong</p>
                  ) : (
                    dayEvents.map((ev) => (
                      <button
                        key={ev.id_transaksi}
                        type="button"
                        onClick={() => setSelectedEvent(ev)}
                        className={`w-full rounded-[8px] border p-2 text-left text-xs transition-colors cursor-pointer ${
                          ev.jenis === "booking"
                            ? "border-[#DAE2FD] bg-[#F2F3FF] hover:bg-[#EAEDFF]"
                            : "border-[#006C49]/25 bg-[rgba(108,248,187,0.16)] hover:bg-[rgba(108,248,187,0.3)]"
                        }`}
                      >
                        <p className="font-bold text-[#131B2E] line-clamp-1">
                          {ev.aset.nama_aset}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#444653]">
                          {ev.jam_mulai}–{ev.jam_selesai}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-[#757684]">
                          {ev.keperluan}
                        </p>
                      </button>
                    ))
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {viewMode === "day" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="h-5 w-5 text-[#00288E]" />
              Agenda Disetujui pada {formatTanggalId(toDateStr(cursorDate))}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {eventsOnDate(toDateStr(cursorDate)).length === 0 ? (
              <p className="py-10 text-center text-sm text-[#757684]">
                Tidak ada jadwal booking ruangan atau peminjaman barang yang disetujui pada tanggal ini.
              </p>
            ) : (
              <div className="space-y-3">
                {eventsOnDate(toDateStr(cursorDate)).map((ev) => (
                  <div
                    key={ev.id_transaksi}
                    onClick={() => setSelectedEvent(ev)}
                    className="flex flex-col gap-2 rounded-[8px] border border-[#E2E8F0] bg-[#FAF8FF] p-4 hover:border-[#00288E] cursor-pointer sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={ev.jenis === "booking" ? "blue" : "default"}>
                          {ev.jenis === "booking"
                            ? "Booking Ruangan"
                            : `Pinjam Barang (${ev.jumlah} unit)`}
                        </Badge>
                        <span className="text-xs text-[#757684]">
                          {ev.aset.gedung.nama_gedung}
                        </span>
                      </div>
                      <h4 className="font-manrope mt-1.5 text-base font-bold text-[#131B2E]">
                        {ev.aset.nama_aset}
                      </h4>
                      <p className="text-sm text-[#444653]">{ev.keperluan}</p>
                    </div>
                    <div className="text-left sm:text-right text-xs text-[#444653] space-y-1">
                      <p className="font-bold text-[#00288E]">
                        {ev.jam_mulai} – {ev.jam_selesai} WIB
                      </p>
                      <p>
                        Peminjam: <strong>{ev.user.nama}</strong> ({ev.user.program_studi})
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Detail Event Dialog */}
      <Dialog
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.aset.nama_aset || "Detail Jadwal"}
        description={selectedEvent?.aset.gedung.nama_gedung}
      >
        {selectedEvent && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Badge variant={selectedEvent.jenis === "booking" ? "blue" : "secondary"}>
                {selectedEvent.jenis === "booking"
                  ? "Booking Ruangan"
                  : `Peminjaman Barang (${selectedEvent.jumlah} unit)`}
              </Badge>
              <Badge variant="default">{selectedEvent.status}</Badge>
            </div>

            <div className="rounded-[8px] bg-[#F2F3FF] p-4 space-y-2 text-xs sm:text-sm">
              <p className="flex items-center gap-2 text-[#131B2E]">
                <Clock className="h-4 w-4 text-[#00288E]" />
                <span>
                  {formatTanggalId(selectedEvent.tgl_mulai)} ({selectedEvent.jam_mulai})
                  s.d. {formatTanggalId(selectedEvent.tgl_selesai)} (
                  {selectedEvent.jam_selesai})
                </span>
              </p>
              <p className="flex items-center gap-2 text-[#131B2E]">
                <User className="h-4 w-4 text-[#00288E]" />
                <span>
                  {selectedEvent.user.nama} — {selectedEvent.user.program_studi}
                </span>
              </p>
              <p className="flex items-center gap-2 text-[#131B2E]">
                <Building2 className="h-4 w-4 text-[#00288E]" />
                <span>{selectedEvent.aset.gedung.nama_gedung}</span>
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-[#757684]">
                Keperluan
              </p>
              <p className="mt-1 text-[#131B2E]">{selectedEvent.keperluan}</p>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
