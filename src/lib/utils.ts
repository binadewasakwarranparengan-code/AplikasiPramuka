import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTanggal(tanggal: string | Date | null | undefined): string {
  if (!tanggal) return "-";
  const date = new Date(tanggal);
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function formatDateTime(dt: string | Date | null | undefined): string {
  if (!dt) return "-";
  const date = new Date(dt);
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID");
}

export function hitungUmur(tanggalLahir: string | Date | null | undefined): string {
  if (!tanggalLahir) return "-";
  const lahir = new Date(tanggalLahir);
  if (isNaN(lahir.getTime())) return "-";
  const sekarang = new Date();
  const umur = sekarang.getFullYear() - lahir.getFullYear();
  return `${umur} tahun`;
}

export const JABATAN_OPTIONS = [
  "Pembina",
  "Pembantu Pembina",
  "Andalan Ranting",
  "Mabigus",
  "Pelatih",
  "Instruktur",
  "Pengurus Kwarran",
];

export const GOLONGAN_OPTIONS = [
  "Siaga",
  "Penggalang",
  "Penegak",
  "Pandega",
  "Kwarran",
];

export const JENJANG_KURSUS_OPTIONS = [
  "Non-Kursus",
  "Orientasi",
  "KMD",
  "KML",
  "KPD",
  "KPL",
];

export const JENJANG_SATUAN_OPTIONS = [
  "SD/MI",
  "SMP/MTs",
  "SMA/SMK/MA",
  "Kwarran",
  "Lainnya",
];

export const STATUS_VERIFIKASI_LABEL: Record<string, { label: string; color: string }> = {
  draft: { label: "Draft", color: "bg-gray-100 text-gray-700" },
  pending: { label: "Menunggu Verifikasi", color: "bg-yellow-100 text-yellow-700" },
  verified: { label: "Terverifikasi", color: "bg-green-100 text-green-700" },
  revisi: { label: "Perlu Revisi", color: "bg-red-100 text-red-700" },
};
