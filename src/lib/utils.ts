import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const HARI_INDONESIA = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
] as const;

const BULAN_INDONESIA = [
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
] as const;

/**
 * Mengembalikan nama hari dalam bahasa Indonesia untuk string tanggal YYYY-MM-DD.
 */
export function getIndonesianDayName(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return HARI_INDONESIA[date.getDay()];
}

/**
 * Memformat tanggal YYYY-MM-DD ke format Indonesia, contoh: "02 Desember 2026".
 */
export function formatTanggalId(dateStr: string): string {
  if (!dateStr || !dateStr.includes("-")) return dateStr;
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return dateStr;
  return `${String(day).padStart(2, "0")} ${BULAN_INDONESIA[month - 1]} ${year}`;
}

/**
 * Mengembalikan string tanggal YYYY-MM-DD dan jam HH:mm saat ini di zona waktu Asia/Jakarta.
 */
export function getJakartaNow(referenceDate: Date = new Date()): {
  dateStr: string;
  timeStr: string;
  dateTimeStr: string;
} {
  const formatter = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(referenceDate);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  const dateStr = `${get("year")}-${get("month")}-${get("day")}`;
  const timeStr = `${get("hour")}:${get("minute")}`;
  return {
    dateStr,
    timeStr,
    dateTimeStr: `${dateStr}T${timeStr}`,
  };
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
