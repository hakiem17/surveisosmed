import { connection } from "next/server";
import { redirect } from "next/navigation";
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
  if (isSupabaseConfigured()) {
    try {
      const supabase = await serverClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        redirect("/login");
      }
    } catch {
      redirect("/login");
    }
  }

  let userEmail = "admin@hulusungaitengahkab.go.id";
  let responses = [];
  let isLiveDb = false;
  let isSampleData = false;

  if (isSupabaseConfigured()) {
    try {
      const adminClient = serviceClient();
      const { data: respData } = await adminClient
        .from("responses")
        .select("*")
        .eq("periode", PERIODE)
        .order("created_at", { ascending: false });
      if (respData && respData.length > 0) {
        responses = respData;
        isLiveDb = true;
      }
    } catch (e) {
      console.warn("Supabase load error in dashboard:", e);
    }
  }

  // Jika DB kosong atau offline, ambil dari local file jika ada
  if (responses.length === 0) {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      try {
        const local = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf8"));
        if (Array.isArray(local) && local.length > 0) {
          responses = local;
        }
      } catch {}
    }
  }

  // Jika masih kosong, gunakan sampel data sintetis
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
