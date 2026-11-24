import { calculateIndices, getKlaster } from "./survey";
import { KECAMATAN_HST } from "./master-data";

/**
 * Generator data sintetis realistis untuk survei efektivitas media sosial Pemkab HST 2026.
 * Digunakan untuk pratinjau dashboard dan ekspor saat database belum terisi.
 */
export function generateSampleResponses(count = 150) {
  const responses = [];
  const kecs = KECAMATAN_HST.map((k) => k.id);
  const ages = ["17_25", "26_35", "36_45", "46_55", "55_plus"];
  const jobs = ["pelajar", "asn", "swasta", "wiraswasta", "petani", "irt", "tidak_bekerja"];
  const platforms = ["facebook", "instagram", "tiktok", "youtube", "whatsapp", "twitter"];
  const b4List = ["medsos_resmi", "website_resmi", "media_massa", "grup_non_pemda", "aparat_desa", "keluarga_teman"];
  const c1List = ["harian", "mingguan", "mingguan", "bulanan", "jarang"];
  const c2List = ["layanan_publik", "bansos", "kebijakan", "infrastruktur", "darurat", "karir", "pariwisata"];
  const d1List = ["sering", "kadang", "kadang", "jarang", "tidak_pernah"];
  const d3List = ["tuntas", "tuntas", "belum_tuntas", "tidak_ditanggapi"];
  const f1List = ["tidak_tahu_akun", "sulit_bedakan", "kurang_lengkap", "terlambat", "bahasa_sulit", "kuota_jaringan", "tidak_ada"];
  const f2List = ["layanan_lengkap", "tanggapan_cepat", "bahasa_sederhana", "video_infografis", "penanda_resmi", "info_darurat"];

  for (let i = 1; i <= count; i++) {
    const a1 = kecs[i % kecs.length];
    const a2 = ages[i % ages.length];
    const a3 = i % 2 === 0 ? "L" : "P";
    const a4 = jobs[i % jobs.length];

    const isNonSocial = i % 15 === 0;
    const b1 = isNonSocial
      ? ["tidak_menggunakan"]
      : [platforms[i % 4], platforms[(i + 1) % platforms.length], "whatsapp"];

    let b2 = "belum_pernah";
    if (!isNonSocial) {
      b2 = i % 4 === 0 ? "belum_pernah" : i % 3 === 0 ? "melihat" : "mengikuti";
    }

    const b3 = b1.includes("tidak_menggunakan") ? null : b1[0];
    const b4 = b4List[i % b4List.length];

    const isKlaster12 = b2 === "mengikuti" || b2 === "melihat";

    let c1 = null, c2 = [], c3_1 = null, c3_2 = null, c3_3 = null, c3_4 = null;
    let d1 = null, d2 = null, d3 = null, d4 = null;
    let e1 = null, e2 = null, e3 = null, e4 = null;

    if (isKlaster12) {
      c1 = c1List[i % c1List.length];
      c2 = [c2List[i % c2List.length], c2List[(i + 2) % c2List.length]];
      c3_1 = 3 + (i % 3); // 3, 4, 5
      c3_2 = 3 + ((i + 1) % 3);
      c3_3 = 2 + (i % 4); // 2, 3, 4, 5
      c3_4 = 3 + ((i + 2) % 3);

      d1 = d1List[i % d1List.length];
      d2 = i % 3 === 0 ? "pernah" : "tidak_pernah";
      if (d2 === "pernah") {
        d3 = d3List[i % d3List.length];
        if (d3 !== "tidak_ditanggapi") {
          d4 = 3 + (i % 3);
        }
      }

      e1 = 3 + (i % 3);
      e2 = 3 + ((i + 1) % 3);
      e3 = 3 + ((i + 2) % 3);
      e4 = i % 5 === 0 ? "ragu" : i % 9 === 0 ? "tidak_bersedia" : "bersedia";
    }

    const f1 = [f1List[i % f1List.length], f1List[(i + 3) % f1List.length]];
    const f2 = [f2List[i % f2List.length], f2List[(i + 2) % f2List.length]];
    const f3 = i % 6 === 0 ? "Semoga informasi pelayanan administrasi kependudukan lebih sering diperbarui jadwalnya." : null;

    const rowAnswers = {
      a1, a2, a3, a4, b1, b2, b3, b4,
      c1, c2, c3_1, c3_2, c3_3, c3_4,
      d1, d2, d3, d4,
      e1, e2, e3, e4,
      f1, f2, f3,
    };

    const ind = calculateIndices(rowAnswers);
    const klaster = getKlaster(rowAnswers);
    const dur = 120 + (i * 23) % 280;

    responses.push({
      id: `resp-sim-${1000 + i}`,
      periode: 2026,
      created_at: new Date(Date.now() - (count - i) * 1800000).toISOString(),
      duration_sec: dur,
      flag_fast: dur < 60,
      consent: true,
      a1,
      a1_dalam_hst: a1 !== "luar_hst",
      a2,
      a2_nikah: null,
      a3,
      a4,
      a4_lain: null,
      b1,
      b1_lain: null,
      b2,
      b3,
      b4,
      b4_lain: null,
      c1,
      c2,
      c2_lain: null,
      c3_1,
      c3_2,
      c3_3,
      c3_4,
      d1,
      d2,
      d3,
      d4,
      e1,
      e2,
      e3,
      e4,
      f1,
      f1_lain: null,
      f2,
      f2_lain: null,
      f3,
      klaster,
      skor_ikk: ind.ikk,
      skor_ikp: ind.ikp,
      skor_sk: ind.sk,
      skor_sm: ind.sm,
      skor_iems: ind.iems,
    });
  }

  return responses;
}
