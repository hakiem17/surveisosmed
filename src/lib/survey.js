/**
 * Definisi kuesioner, aturan alur (skip logic), validasi, dan rumus indeks.
 * Sumber: KAK dan Instrumen Survei Efektivitas Pemanfaatan Media Sosial
 * Pemerintah Kabupaten Hulu Sungai Tengah Tahun 2026 (Diskominfo SP)
 *   - Bagian II  : Instrumen / Kuesioner (PS, A1–F3)
 *   - Lampiran 1 : Alur pertanyaan (skip logic)
 *   - Lampiran 2 : Penyekoran dan rumus indeks komposit (IKK, IKP, SK, SM, IEMS)
 *   - Lampiran 3 : Matriks tujuan, indikator, dan pertanyaan (I-01 s/d I-16)
 */

export const PERIODE = 2026;
export const F3_MAX = 500;
export const LAINNYA_MAX = 100;
export const FAST_THRESHOLD_SEC = 60; // < 1 menit dianggap tidak wajar

/* ------------------------------------------------------------------ */
/* Opsi jawaban                                                        */
/* ------------------------------------------------------------------ */

export const OPT = {
  A1: [
    { v: "barabai", l: "Kecamatan Barabai", dalam_hst: true },
    { v: "batu_benawa", l: "Kecamatan Batu Benawa", dalam_hst: true },
    { v: "hantakan", l: "Kecamatan Hantakan", dalam_hst: true },
    { v: "batang_alai_selatan", l: "Kecamatan Batang Alai Selatan", dalam_hst: true },
    { v: "limpasu", l: "Kecamatan Limpasu", dalam_hst: true },
    { v: "batang_alai_timur", l: "Kecamatan Batang Alai Timur", dalam_hst: true },
    { v: "batang_alai_utara", l: "Kecamatan Batang Alai Utara", dalam_hst: true },
    { v: "pandawan", l: "Kecamatan Pandawan", dalam_hst: true },
    { v: "labuan_amas_utara", l: "Kecamatan Labuan Amas Utara", dalam_hst: true },
    { v: "labuan_amas_selatan", l: "Kecamatan Labuan Amas Selatan", dalam_hst: true },
    { v: "haruyan", l: "Kecamatan Haruyan", dalam_hst: true },
    { v: "luar_hst", l: "Di luar Kabupaten Hulu Sungai Tengah", dalam_hst: false },
  ],
  A2: [
    { v: "u17", l: "Di bawah 17 Tahun" },
    { v: "17_25", l: "17 – 25 Tahun" },
    { v: "26_35", l: "26 – 35 Tahun" },
    { v: "36_45", l: "36 – 45 Tahun" },
    { v: "46_55", l: "46 – 55 Tahun" },
    { v: "55_plus", l: "Di atas 55 Tahun" },
  ],
  A2_NIKAH: [
    { v: "sudah", l: "Sudah / Pernah menikah" },
    { v: "belum", l: "Belum pernah menikah" },
  ],
  A3: [
    { v: "L", l: "Laki-laki" },
    { v: "P", l: "Perempuan" },
  ],
  A4: [
    { v: "pelajar", l: "Pelajar / Mahasiswa" },
    { v: "asn", l: "ASN / TNI / Polri" },
    { v: "swasta", l: "Karyawan Swasta / BUMN / BUMD" },
    { v: "wiraswasta", l: "Wiraswasta / Pedagang / Pelaku UMKM" },
    { v: "petani", l: "Petani / Pekebun / Peternak / Nelayan" },
    { v: "irt", l: "Ibu Rumah Tangga" },
    { v: "tidak_bekerja", l: "Tidak / Belum Bekerja" },
    { v: "lainnya", l: "Lainnya", other: true },
  ],
  B1: [
    { v: "facebook", l: "Facebook" },
    { v: "instagram", l: "Instagram" },
    { v: "tiktok", l: "TikTok" },
    { v: "youtube", l: "YouTube" },
    { v: "whatsapp", l: "WhatsApp (termasuk Saluran / Channel)" },
    { v: "twitter", l: "X (Twitter)" },
    { v: "threads", l: "Threads" },
    { v: "lainnya", l: "Lainnya", other: true },
    { v: "tidak_menggunakan", l: "Saya tidak menggunakan media sosial", exclusive: true },
  ],
  B2: [
    { v: "mengikuti", l: "Saya mengikuti (follow/subscribe/bergabung) minimal satu akun resmi", klaster: 1 },
    { v: "melihat", l: "Saya pernah melihat kontennya, tetapi tidak mengikuti", klaster: 2 },
    { v: "belum_pernah", l: "Saya belum pernah melihat kontennya", klaster: 3 },
  ],
  B4: [
    { v: "medsos_resmi", l: "Media Sosial Resmi Pemkab. HST / Perangkat Daerah" },
    { v: "website_resmi", l: "Website Resmi Pemkab. HST / Perangkat Daerah" },
    { v: "media_massa", l: "Media Massa (Televisi, Radio, Surat Kabar, Portal Berita)" },
    { v: "grup_non_pemda", l: "Grup Percakapan atau Akun Media Sosial Non-Pemerintah" },
    { v: "aparat_desa", l: "Aparat Desa / Kelurahan / RT, atau Tokoh Masyarakat" },
    { v: "keluarga_teman", l: "Keluarga, Tetangga, atau Teman" },
    { v: "lainnya", l: "Lainnya", other: true },
  ],
  C1: [
    { v: "harian", l: "Hampir setiap hari" },
    { v: "mingguan", l: "Beberapa kali seminggu" },
    { v: "bulanan", l: "Beberapa kali sebulan" },
    { v: "jarang", l: "Jarang (kurang dari sekali sebulan)" },
    { v: "tidak_sama_sekali", l: "Tidak sama sekali dalam satu bulan terakhir" },
  ],
  C2: [
    { v: "layanan_publik", l: "Layanan publik (kependudukan, kesehatan, pendidikan, perizinan)" },
    { v: "bansos", l: "Program bantuan sosial dan pemberdayaan" },
    { v: "kebijakan", l: "Pengumuman, kebijakan, dan peraturan daerah" },
    { v: "infrastruktur", l: "Pembangunan dan infrastruktur (jalan, air bersih, listrik)" },
    { v: "darurat", l: "Kebencanaan, cuaca, dan keadaan darurat" },
    { v: "karir", l: "Lowongan kerja, pelatihan, dan beasiswa" },
    { v: "ekonomi", l: "Ekonomi, harga kebutuhan pokok, dan UMKM" },
    { v: "kegiatan_pemda", l: "Kegiatan pimpinan daerah dan pemerintahan" },
    { v: "pariwisata", l: "Pariwisata, budaya, dan agenda daerah" },
    { v: "lainnya", l: "Lainnya", other: true },
  ],
  D1: [
    { v: "sering", l: "Sering" },
    { v: "kadang", l: "Kadang-kadang" },
    { v: "jarang", l: "Jarang" },
    { v: "tidak_pernah", l: "Tidak pernah" },
  ],
  D2: [
    { v: "pernah", l: "Pernah" },
    { v: "tidak_pernah", l: "Tidak pernah" },
  ],
  D3: [
    { v: "tuntas", l: "Ditanggapi dan masalah / pertanyaan saya tuntas" },
    { v: "belum_tuntas", l: "Ditanggapi, tetapi belum tuntas" },
    { v: "tidak_ditanggapi", l: "Tidak ditanggapi" },
  ],
  E4: [
    { v: "bersedia", l: "Bersedia" },
    { v: "ragu", l: "Ragu-ragu" },
    { v: "tidak_bersedia", l: "Tidak bersedia" },
  ],
  F1: [
    { v: "tidak_tahu_akun", l: "Tidak tahu akun resmi Pemkab. HST / Perangkat Daerah" },
    { v: "sulit_bedakan", l: "Sulit membedakan akun resmi dan akun tidak resmi / palsu" },
    { v: "kurang_lengkap", l: "Informasi kurang lengkap atau kurang jelas" },
    { v: "terlambat", l: "Informasi terlambat disampaikan" },
    { v: "bahasa_sulit", l: "Bahasa atau istilah sulit dipahami" },
    { v: "tidak_ditanggapi", l: "Pertanyaan atau aduan tidak ditanggapi" },
    { v: "kuota_jaringan", l: "Kuota internet atau jaringan terbatas" },
    { v: "tidak_menggunakan", l: "Tidak menggunakan media sosial" },
    { v: "tidak_ada", l: "Tidak ada hambatan", exclusive: true },
    { v: "lainnya", l: "Lainnya", other: true },
  ],
  F2: [
    { v: "layanan_lengkap", l: "Informasi layanan publik yang lebih lengkap dan praktis (syarat, alur, jadwal)" },
    { v: "tanggapan_cepat", l: "Tanggapan yang lebih cepat atas pertanyaan dan aduan" },
    { v: "bahasa_sederhana", l: "Bahasa yang lebih sederhana atau menggunakan bahasa daerah" },
    { v: "video_infografis", l: "Lebih banyak video pendek dan infografis" },
    { v: "live_dialog", l: "Siaran langsung atau dialog interaktif dengan pemerintah" },
    { v: "penanda_resmi", l: "Penanda akun resmi yang jelas agar tidak tertipu akun palsu" },
    { v: "info_darurat", l: "Informasi darurat dan kebencanaan yang lebih cepat" },
    { v: "lainnya", l: "Lainnya", other: true },
  ],
};

export const C3_ITEMS = [
  { k: "c3_1", t: "Informasi yang disampaikan sesuai dengan kebutuhan saya." },
  { k: "c3_2", t: "Bahasa dan penyajian informasi mudah dipahami." },
  { k: "c3_3", t: "Informasi disampaikan dengan cepat dan selalu terbaru." },
  { k: "c3_4", t: "Tampilan konten (gambar, infografis, video) menarik untuk dilihat." },
];

export const SCALE_LABELS = {
  c3: { min: "1 = Sangat tidak setuju", max: "5 = Sangat setuju" },
  d4: { min: "1 = Sangat tidak puas", max: "5 = Sangat puas" },
  e1: { min: "1 = Sangat tidak percaya", max: "5 = Sangat percaya" },
  e2: { min: "1 = Sangat tidak puas", max: "5 = Sangat puas" },
  e3: { min: "1 = Tidak membantu sama sekali", max: "5 = Sangat membantu" },
};

/* ------------------------------------------------------------------ */
/* Logika Klaster & Alur (Skip Logic)                                  */
/* ------------------------------------------------------------------ */

/**
 * Menentukan klaster responden berdasarkan B1 dan B2:
 * - Klaster 1: Mengikuti akun resmi (B2 = "mengikuti")
 * - Klaster 2: Pernah melihat konten akun resmi (B2 = "melihat")
 * - Klaster 3: Tidak menggunakan medsos (B1 = "tidak_menggunakan") ATAU belum pernah melihat (B2 = "belum_pernah")
 */
export function getKlaster(ans = {}) {
  const b1Arr = Array.isArray(ans.b1) ? ans.b1 : (typeof ans.b1 === "string" ? [ans.b1] : []);
  if (b1Arr.includes("tidak_menggunakan")) return 3;
  if (ans.b2 === "belum_pernah") return 3;
  if (ans.b2 === "mengikuti") return 1;
  if (ans.b2 === "melihat") return 2;
  return 3;
}

export function isKlaster12(ans = {}) {
  const k = getKlaster(ans);
  return k === 1 || k === 2;
}

/**
 * Opsi dropdown B3 dinamis dari platform yang dipilih di B1
 */
export function b3Options(b1Answers = [], b1Lain = "") {
  if (!Array.isArray(b1Answers) || b1Answers.length === 0) return [];
  const b1Filtered = b1Answers.filter((v) => v !== "tidak_menggunakan");
  return OPT.B1.filter((o) => b1Filtered.includes(o.v)).map((o) => {
    if (o.v === "lainnya" && b1Lain && b1Lain.trim()) {
      return { v: o.v, l: `Lainnya: ${b1Lain.trim()}` };
    }
    return { v: o.v, l: o.l };
  });
}

/**
 * Helper toggle checkbox multi-select dengan dukungan exclusive
 */
export function toggleMulti(current = [], val, exclusive = false) {
  if (exclusive) {
    return current.includes(val) ? [] : [val];
  }
  const clean = current.filter((x) => x !== "tidak_menggunakan" && x !== "tidak_ada");
  if (clean.includes(val)) {
    return clean.filter((x) => x !== val);
  }
  return [...clean, val];
}

/* ------------------------------------------------------------------ */
/* Rumus Indeks Komposit (Lampiran 2 KAK)                              */
/* ------------------------------------------------------------------ */

const norm = (v) => {
  const n = Number(v);
  if (!v || isNaN(n) || n < 1 || n > 5) return null;
  return ((n - 1) / 4) * 100;
};

export function getIndeksCategory(score) {
  if (score === null || score === undefined || isNaN(score)) return "—";
  if (score < 40) return "Rendah";
  if (score < 70) return "Sedang";
  return "Tinggi";
}

export function calculateIndices(ans = {}) {
  if (!isKlaster12(ans)) {
    return {
      ikk: null,
      ikp: null,
      sk: null,
      sm: null,
      iems: null,
      ikkCategory: "—",
      ikpCategory: "—",
      iemsCategory: "—",
      klaster: getKlaster(ans),
    };
  }

  // 1. Indeks Kualitas Konten (IKK)
  const c3_1 = norm(ans.c3_1);
  const c3_2 = norm(ans.c3_2);
  const c3_3 = norm(ans.c3_3);
  const c3_4 = norm(ans.c3_4);
  const c3Scores = [c3_1, c3_2, c3_3, c3_4].filter((x) => x !== null);
  const ikk = c3Scores.length === 4 ? c3Scores.reduce((a, b) => a + b, 0) / 4 : null;

  // 2. Indeks Kepercayaan (IKP)
  const ikp = norm(ans.e1);

  // 3. Skor Kepuasan (SK)
  const sk = norm(ans.e2);

  // 4. Skor Manfaat (SM)
  const sm = norm(ans.e3);

  // 5. Indeks Efektivitas Media Sosial (IEMS)
  const validComponents = [ikk, ikp, sk, sm].filter((x) => x !== null);
  const iems = validComponents.length === 4 ? validComponents.reduce((a, b) => a + b, 0) / 4 : null;

  return {
    ikk: ikk !== null ? Math.round(ikk * 10) / 10 : null,
    ikp: ikp !== null ? Math.round(ikp * 10) / 10 : null,
    sk: sk !== null ? Math.round(sk * 10) / 10 : null,
    sm: sm !== null ? Math.round(sm * 10) / 10 : null,
    iems: iems !== null ? Math.round(iems * 10) / 10 : null,
    ikkCategory: getIndeksCategory(ikk),
    ikpCategory: getIndeksCategory(ikp),
    iemsCategory: getIndeksCategory(iems),
    klaster: getKlaster(ans),
  };
}

/* ------------------------------------------------------------------ */
/* Validasi per Seksi                                                  */
/* ------------------------------------------------------------------ */

export function validateSection(stepKey, ans = {}) {
  const err = {};

  if (stepKey === "PS") {
    if (ans.ps !== "ya") {
      err.ps = "Persetujuan diperlukan untuk melanjutkan survei.";
    }
  }

  if (stepKey === "A") {
    if (!ans.a1) err.a1 = "Pilih tempat domisili / kecamatan Anda.";
    if (!ans.a2) err.a2 = "Pilih kelompok umur Anda.";
    if (ans.a2 === "u17") {
      if (!ans.a2_nikah) {
        err.a2_nikah = "Konfirmasi status pernikahan diperlukan untuk responden di bawah 17 tahun.";
      } else if (ans.a2_nikah === "belum") {
        err.a2_nikah = "Mohon maaf, survei ini ditujukan untuk penduduk berusia minimal 17 tahun atau sudah/pernah menikah.";
      }
    }
    if (!ans.a3) err.a3 = "Pilih jenis kelamin Anda.";
    if (!ans.a4) err.a4 = "Pilih pekerjaan / kegiatan utama Anda.";
    if (ans.a4 === "lainnya" && (!ans.a4_lain || !ans.a4_lain.trim())) {
      err.a4_lain = "Sebutkan pekerjaan / kegiatan Anda.";
    }
  }

  if (stepKey === "B") {
    if (!ans.b1 || ans.b1.length === 0) {
      err.b1 = "Pilih minimal satu media sosial yang Anda gunakan, atau pilih 'Saya tidak menggunakan media sosial'.";
    }
    if (ans.b1 && ans.b1.includes("lainnya") && (!ans.b1_lain || !ans.b1_lain.trim())) {
      err.b1_lain = "Sebutkan media sosial lainnya.";
    }

    const tidakMedsos = ans.b1 && ans.b1.includes("tidak_menggunakan");
    if (!tidakMedsos) {
      if (!ans.b2) err.b2 = "Pilih status Anda terhadap akun resmi Pemkab HST / Perangkat Daerah.";
      if (ans.b2 && ans.b2 !== "belum_pernah") {
        const b1HasOptions = Array.isArray(ans.b1) && ans.b1.some((x) => x !== "tidak_menggunakan");
        if (b1HasOptions && !ans.b3) {
          err.b3 = "Pilih platform media sosial yang paling sering Anda pakai untuk melihat informasi Pemkab HST.";
        }
      }
    }

    if (!ans.b4) err.b4 = "Pilih sumber informasi tentang Pemkab HST yang paling Anda percaya.";
    if (ans.b4 === "lainnya" && (!ans.b4_lain || !ans.b4_lain.trim())) {
      err.b4_lain = "Sebutkan sumber informasi lainnya.";
    }
  }

  if (stepKey === "C") {
    if (isKlaster12(ans)) {
      if (!ans.c1) err.c1 = "Pilih frekuensi Anda melihat konten akun resmi.";
      if (!ans.c2 || ans.c2.length === 0) {
        err.c2 = "Pilih minimal satu jenis informasi yang paling Anda butuhkan (maksimal 3).";
      } else if (ans.c2.length > 3) {
        err.c2 = "Maksimal 3 jenis informasi.";
      }
      if (ans.c2 && ans.c2.includes("lainnya") && (!ans.c2_lain || !ans.c2_lain.trim())) {
        err.c2_lain = "Sebutkan jenis informasi lainnya.";
      }

      C3_ITEMS.forEach((it) => {
        if (!ans[it.k]) err[it.k] = "Beri penilaian pada skala 1 sampai 5.";
      });
    }
  }

  if (stepKey === "D") {
    if (isKlaster12(ans)) {
      if (!ans.d1) err.d1 = "Pilih frekuensi interaksi Anda.";
      if (!ans.d2) err.d2 = "Pilih pernah atau tidak menyampaikan pertanyaan/aduan.";
      if (ans.d2 === "pernah") {
        if (!ans.d3) err.d3 = "Pilih status tanggapan pertanyaan/aduan Anda.";
        if (ans.d3 && ans.d3 !== "tidak_ditanggapi") {
          if (!ans.d4) err.d4 = "Beri penilaian kepuasan terhadap kecepatan dan kejelasan tanggapan.";
        }
      }
    }
  }

  if (stepKey === "E") {
    if (isKlaster12(ans)) {
      if (!ans.e1) err.e1 = "Beri penilaian kepercayaan terhadap kebenaran informasi.";
      if (!ans.e2) err.e2 = "Beri penilaian kepuasan keseluruhan terhadap media sosial Pemkab HST.";
      if (!ans.e3) err.e3 = "Beri penilaian seberapa besar akun resmi membantu Anda.";
      if (!ans.e4) err.e4 = "Pilih kesediaan Anda mengajak keluarga/teman.";
    }
  }

  if (stepKey === "F") {
    if (!ans.f1 || ans.f1.length === 0) {
      err.f1 = "Pilih minimal satu hambatan, atau pilih 'Tidak ada hambatan'.";
    } else if (ans.f1.length > 3) {
      err.f1 = "Maksimal 3 hambatan.";
    }
    if (ans.f1 && ans.f1.includes("lainnya") && (!ans.f1_lain || !ans.f1_lain.trim())) {
      err.f1_lain = "Sebutkan hambatan lainnya.";
    }

    if (!ans.f2 || ans.f2.length === 0) {
      err.f2 = "Pilih minimal satu harapan perbaikan (maksimal 3).";
    } else if (ans.f2.length > 3) {
      err.f2 = "Maksimal 3 harapan perbaikan.";
    }
    if (ans.f2 && ans.f2.includes("lainnya") && (!ans.f2_lain || !ans.f2_lain.trim())) {
      err.f2_lain = "Sebutkan harapan lainnya.";
    }

    if (ans.f3 && ans.f3.length > F3_MAX) {
      err.f3 = `Saran maksimal ${F3_MAX} karakter.`;
    }
  }

  return { ok: Object.keys(err).length === 0, errors: err };
}

/**
 * Membangun objek baris database yang tervalidasi dan ternormalisasi.
 */
export function buildResponseRow(ans = {}) {
  const klaster = getKlaster(ans);
  const ind = calculateIndices(ans);

  const row = {
    a1: ans.a1 || null,
    a1_dalam_hst: ans.a1 ? ans.a1 !== "luar_hst" : null,
    a2: ans.a2 || null,
    a2_nikah: ans.a2 === "u17" ? (ans.a2_nikah || null) : null,
    a3: ans.a3 || null,
    a4: ans.a4 || null,
    a4_lain: ans.a4 === "lainnya" ? (ans.a4_lain || null) : null,
    b1: Array.isArray(ans.b1) ? ans.b1 : [],
    b1_lain: ans.b1?.includes("lainnya") ? (ans.b1_lain || null) : null,
    b2: ans.b2 || null,
    b3: ans.b3 || null,
    b4: ans.b4 || null,
    b4_lain: ans.b4 === "lainnya" ? (ans.b4_lain || null) : null,
    c1: isKlaster12(ans) ? (ans.c1 || null) : null,
    c2: isKlaster12(ans) && Array.isArray(ans.c2) ? ans.c2 : [],
    c2_lain: ans.c2?.includes("lainnya") ? (ans.c2_lain || null) : null,
    c3_1: isKlaster12(ans) && ans.c3_1 ? Number(ans.c3_1) : null,
    c3_2: isKlaster12(ans) && ans.c3_2 ? Number(ans.c3_2) : null,
    c3_3: isKlaster12(ans) && ans.c3_3 ? Number(ans.c3_3) : null,
    c3_4: isKlaster12(ans) && ans.c3_4 ? Number(ans.c3_4) : null,
    d1: isKlaster12(ans) ? (ans.d1 || null) : null,
    d2: isKlaster12(ans) ? (ans.d2 || null) : null,
    d3: ans.d2 === "pernah" ? (ans.d3 || null) : null,
    d4: ans.d3 && ans.d3 !== "tidak_ditanggapi" && ans.d4 ? Number(ans.d4) : null,
    e1: isKlaster12(ans) && ans.e1 ? Number(ans.e1) : null,
    e2: isKlaster12(ans) && ans.e2 ? Number(ans.e2) : null,
    e3: isKlaster12(ans) && ans.e3 ? Number(ans.e3) : null,
    e4: isKlaster12(ans) ? (ans.e4 || null) : null,
    f1: Array.isArray(ans.f1) ? ans.f1 : [],
    f1_lain: ans.f1?.includes("lainnya") ? (ans.f1_lain || null) : null,
    f2: Array.isArray(ans.f2) ? ans.f2 : [],
    f2_lain: ans.f2?.includes("lainnya") ? (ans.f2_lain || null) : null,
    f3: ans.f3 ? ans.f3.trim().slice(0, F3_MAX) : null,
    klaster,
    skor_ikk: ind.ikk,
    skor_ikp: ind.ikp,
    skor_sk: ind.sk,
    skor_sm: ind.sm,
    skor_iems: ind.iems,
  };

  return { row, errors: null };
}
