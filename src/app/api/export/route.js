import { NextResponse } from "next/server";
import { isSupabaseConfigured, serviceClient } from "@/lib/supabase";
import { PERIODE } from "@/lib/survey";
import { getKecamatanList } from "@/lib/master-data";
import { generateSampleResponses } from "@/lib/demo-data";
import fs from "fs";
import path from "path";

const LOCAL_STORE_PATH = path.join(process.cwd(), ".local_responses.json");

function getResponses() {
  if (fs.existsSync(LOCAL_STORE_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf8"));
    } catch {
      return [];
    }
  }
  return [];
}

export async function GET() {
  let list = [];
  if (isSupabaseConfigured()) {
    try {
      const supabase = serviceClient();
      const { data } = await supabase
        .from("responses")
        .select("*")
        .eq("periode", PERIODE)
        .order("created_at", { ascending: false });
      list = data || [];
    } catch {
      list = getResponses();
    }
  } else {
    list = getResponses();
  }

  // Jika data masih kosong di mode demo, gunakan sampel
  if (list.length === 0) {
    list = generateSampleResponses(100);
  }

  const kecMap = Object.fromEntries(getKecamatanList().map((k) => [k.id, k.nama]));

  const headers = [
    "ID",
    "Timestamp",
    "Durasi_Detik",
    "Klaster",
    "A1_Domisili",
    "A1_Kecamatan",
    "A1_Dalam_HST",
    "A2_Umur",
    "A2_Nikah",
    "A3_Gender",
    "A4_Pekerjaan",
    "A4_Lain",
    "B1_Platform_Medsos",
    "B1_Lain",
    "B2_Keterpaparan_Akun",
    "B3_Platform_Utama_Pemkab",
    "B4_Sumber_Paling_Dipercaya",
    "B4_Lain",
    "C1_Frekuensi_Lihat",
    "C2_Info_Dibutuhkan",
    "C2_Lain",
    "C3_1_Kesesuaian",
    "C3_2_Kemudahan",
    "C3_3_Kecepatan",
    "C3_4_Tampilan",
    "D1_Frekuensi_Interaksi",
    "D2_Pengalaman_Aduan",
    "D3_Status_Tanggapan",
    "D4_Kepuasan_Tanggapan",
    "E1_Kepercayaan",
    "E2_Kepuasan_Keseluruhan",
    "E3_Tingkat_Manfaat",
    "E4_Bersedia_Rekomendasi",
    "F1_Hambatan",
    "F1_Lain",
    "F2_Harapan",
    "F2_Lain",
    "F3_Saran_Terbuka",
    "Skor_IKK",
    "Skor_IKP",
    "Skor_SK",
    "Skor_SM",
    "Skor_IEMS",
  ];

  const csvRows = [headers.join(",")];

  list.forEach((r) => {
    const row = [
      r.id || "",
      r.created_at || "",
      r.duration_sec ?? "",
      r.klaster ?? "",
      r.a1 || "",
      kecMap[r.a1] || r.a1 || "",
      r.a1_dalam_hst ? "Ya" : "Tidak",
      r.a2 || "",
      r.a2_nikah || "",
      r.a3 || "",
      r.a4 || "",
      `"${(r.a4_lain || "").replace(/"/g, '""')}"`,
      `"${(Array.isArray(r.b1) ? r.b1.join("; ") : r.b1 || "").replace(/"/g, '""')}"`,
      `"${(r.b1_lain || "").replace(/"/g, '""')}"`,
      r.b2 || "",
      r.b3 || "",
      r.b4 || "",
      `"${(r.b4_lain || "").replace(/"/g, '""')}"`,
      r.c1 || "",
      `"${(Array.isArray(r.c2) ? r.c2.join("; ") : r.c2 || "").replace(/"/g, '""')}"`,
      `"${(r.c2_lain || "").replace(/"/g, '""')}"`,
      r.c3_1 ?? "",
      r.c3_2 ?? "",
      r.c3_3 ?? "",
      r.c3_4 ?? "",
      r.d1 || "",
      r.d2 || "",
      r.d3 || "",
      r.d4 ?? "",
      r.e1 ?? "",
      r.e2 ?? "",
      r.e3 ?? "",
      r.e4 || "",
      `"${(Array.isArray(r.f1) ? r.f1.join("; ") : r.f1 || "").replace(/"/g, '""')}"`,
      `"${(r.f1_lain || "").replace(/"/g, '""')}"`,
      `"${(Array.isArray(r.f2) ? r.f2.join("; ") : r.f2 || "").replace(/"/g, '""')}"`,
      `"${(r.f2_lain || "").replace(/"/g, '""')}"`,
      `"${(r.f3 || "").replace(/"/g, '""')}"`,
      r.skor_ikk ?? "",
      r.skor_ikp ?? "",
      r.skor_sk ?? "",
      r.skor_sm ?? "",
      r.skor_iems ?? "",
    ];
    csvRows.push(row.join(","));
  });

  const csv = "\uFEFF" + csvRows.join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="Survei_Medsos_Pemkab_HST_${PERIODE}_Export_${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
