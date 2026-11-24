import { connection } from "next/server";
import { isSupabaseConfigured, serverClient, serviceClient } from "@/lib/supabase";
import { getKecamatanList, DAFTAR_AKUN_RESMI } from "@/lib/master-data";
import { generateSampleResponses } from "@/lib/demo-data";
import { PERIODE } from "@/lib/survey";
import fs from "fs";
import path from "path";
import DashboardClient from "./DashboardClient";

export const metadata = {
  title: "Dashboard Analitik · Survei Medsos Pemkab HST 2026",
  description:
    "Dasbor pemantauan real-time dan analisis 16 indikator statistik sektoral efektivitas media sosial Pemkab Hulu Sungai Tengah.",
};

export const instant = false;

const LOCAL_STORE_PATH = path.join(process.cwd(), ".local_responses.json");

async function getData() {
  let userEmail = "Tamu (Mode Pratinjau)";
  let isLiveDb = false;
  let isSampleData = true;
  let responses = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await serverClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        userEmail = user.email || "admin@hulusungaitengahkab.go.id";
        try {
          const adminClient = serviceClient();
          const { data: respData } = await adminClient
            .from("responses")
            .select("*")
            .eq("periode", PERIODE)
            .order("created_at", { ascending: false });
          // Pastikan data yang diambil adalah skema survei medsos (bukan data survei AI lama)
          const isMedsosSurveyRow =
            respData &&
            respData.length > 0 &&
            (Array.isArray(respData[0].b1) ||
              respData[0].skor_iems !== undefined ||
              respData[0].klaster !== undefined);

          if (isMedsosSurveyRow) {
            responses = respData;
            isLiveDb = true;
            isSampleData = false;
          }
        } catch (dbErr) {
          console.warn("Supabase query error:", dbErr.message);
        }
      }
    } catch (authErr) {
      console.warn("Supabase auth check:", authErr.message);
    }
  }

  // Jika belum dari Supabase, coba baca respon lokal
  if (responses.length === 0) {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      try {
        const local = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf8"));
        if (Array.isArray(local) && local.length > 0) {
          responses = local;
          isSampleData = false;
        }
      } catch {}
    }
  }

  // Jika masih kosong, aktifkan mode demo sintetis untuk pratinjau dashboard baru
  if (responses.length === 0) {
    responses = generateSampleResponses(120);
    isSampleData = true;
  }

  return {
    responses,
    kecamatanList: getKecamatanList(),
    officialAccounts: DAFTAR_AKUN_RESMI,
    userEmail,
    isLiveDb,
    isSampleData,
  };
}

export default async function DashboardPage() {
  await connection();
  const data = await getData();

  return <DashboardClient initialData={data} />;
}
