import { NextResponse } from "next/server";
import { isSupabaseConfigured, serviceClient } from "@/lib/supabase";
import { buildResponseRow, FAST_THRESHOLD_SEC, PERIODE } from "@/lib/survey";
import fs from "fs";
import path from "path";

const LOCAL_STORE_PATH =
  process.env.VERCEL || process.env.NODE_ENV === "production"
    ? path.join("/tmp", ".local_responses.json")
    : path.join(process.cwd(), ".local_responses.json");

function saveLocalDemoResponse(row) {
  try {
    let list = [];
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      list = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf8"));
    }
    const idx = list.findIndex(
      (item) => item.device_id === row.device_id && item.periode === row.periode && row.device_id !== "anonymous"
    );
    if (idx >= 0) {
      return { conflict: true };
    }
    list.unshift({ ...row, id: `local-${Date.now()}`, created_at: new Date().toISOString() });
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(list, null, 2), "utf8");
    return { ok: true };
  } catch (err) {
    console.error("Local store error:", err);
    return { ok: true };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const device_id = body.device_id || `dev-${Date.now()}`;
    const rawAnswers = body.answers || body;

    // Catat jika ada penolakan (consent = false)
    if (body.consent === false || rawAnswers.ps === "tidak") {
      if (isSupabaseConfigured()) {
        try {
          const supabase = serviceClient();
          await supabase.from("responses").insert({
            periode: PERIODE,
            device_id,
            consent: false,
          });
        } catch (e) {
          console.warn("Gagal menyimpan catatan penolakan ke Supabase:", e);
        }
      } else {
        saveLocalDemoResponse({ periode: PERIODE, device_id, consent: false });
      }
      return NextResponse.json({ ok: true, message: "Penolakan telah dicatat." });
    }

    // Bangun baris data
    const { row } = buildResponseRow(rawAnswers);

    const durationSec =
      typeof body.duration_sec === "number"
        ? body.duration_sec
        : body.started_at
        ? Math.max(1, Math.round((Date.now() - new Date(body.started_at).getTime()) / 1000))
        : 90;

    row.periode = PERIODE;
    row.device_id = device_id;
    row.consent = true;
    row.duration_sec = durationSec;
    row.flag_fast = durationSec < FAST_THRESHOLD_SEC;

    if (isSupabaseConfigured()) {
      try {
        const supabase = serviceClient();
        const { error } = await supabase.from("responses").insert(row);
        if (error) {
          if (error.code === "23505") {
            return NextResponse.json(
              { message: "Anda sudah pernah mengisi survei ini pada perangkat ini." },
              { status: 409 }
            );
          }
          console.error("Supabase insert error:", error.message);
          return NextResponse.json(
            { message: "Gagal menyimpan ke database Supabase.", error: error.message },
            { status: 500 }
          );
        }
        return NextResponse.json({ ok: true });
      } catch (dbErr) {
        console.error("Supabase client connection error:", dbErr.message);
        return NextResponse.json(
          { message: "Gagal menghubungkan ke database Supabase.", error: dbErr.message },
          { status: 500 }
        );
      }
    }

    // Fallback mode penyimpanan lokal
    const localResult = saveLocalDemoResponse(row);
    if (localResult.conflict) {
      return NextResponse.json(
        { message: "Anda sudah pernah mengisi survei ini pada perangkat ini." },
        { status: 409 }
      );
    }
    return NextResponse.json({ ok: true, demo: true });
  } catch (err) {
    console.error("API submit error:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan pada server.", error: err.message },
      { status: 500 }
    );
  }
}
