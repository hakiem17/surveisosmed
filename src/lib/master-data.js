/**
 * Master Data Survei Efektivitas Media Sosial Pemkab Hulu Sungai Tengah 2026.
 * - Daftar Wilayah (11 Kecamatan dalam Kab. HST + Luar HST)
 * - Daftar Akun Resmi Media Sosial Pemkab HST dan Perangkat Daerah (Lampiran 5 KAK)
 */

export const KECAMATAN_HST = [
  { id: "barabai", nama: "Kecamatan Barabai", dalam_hst: true, urutan: 1 },
  { id: "batu_benawa", nama: "Kecamatan Batu Benawa", dalam_hst: true, urutan: 2 },
  { id: "hantakan", nama: "Kecamatan Hantakan", dalam_hst: true, urutan: 3 },
  { id: "batang_alai_selatan", nama: "Kecamatan Batang Alai Selatan", dalam_hst: true, urutan: 4 },
  { id: "limpasu", nama: "Kecamatan Limpasu", dalam_hst: true, urutan: 5 },
  { id: "batang_alai_timur", nama: "Kecamatan Batang Alai Timur", dalam_hst: true, urutan: 6 },
  { id: "batang_alai_utara", nama: "Kecamatan Batang Alai Utara", dalam_hst: true, urutan: 7 },
  { id: "pandawan", nama: "Kecamatan Pandawan", dalam_hst: true, urutan: 8 },
  { id: "labuan_amas_utara", nama: "Kecamatan Labuan Amas Utara", dalam_hst: true, urutan: 9 },
  { id: "labuan_amas_selatan", nama: "Kecamatan Labuan Amas Selatan", dalam_hst: true, urutan: 10 },
  { id: "haruyan", nama: "Kecamatan Haruyan", dalam_hst: true, urutan: 11 },
  { id: "luar_hst", nama: "Di luar Kabupaten Hulu Sungai Tengah", dalam_hst: false, urutan: 12 },
];

export function getKecamatanList() {
  return KECAMATAN_HST;
}

// Fallback untuk kompatibilitas master data lama jika dibutuhkan
export function getLocalPerangkatDaerah() {
  return KECAMATAN_HST;
}

export { default as DAFTAR_AKUN_RESMI } from "./official_accounts.json";

export const DEFAULT_PERANGKAT_DAERAH = KECAMATAN_HST;
export function saveLocalPerangkatDaerah() { return true; }
