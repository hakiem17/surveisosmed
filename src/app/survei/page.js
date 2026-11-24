import Link from "next/link";
import { connection } from "next/server";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getKecamatanList, DAFTAR_AKUN_RESMI } from "@/lib/master-data";
import SurveyForm from "./SurveyForm";
import s from "./survei.module.css";

export const metadata = {
  title: "Isi Kuesioner · Survei Medsos Pemkab HST 2026",
  description:
    "Survei Efektivitas Pemanfaatan Media Sosial sebagai Sarana Komunikasi Publik Pemerintah Kabupaten Hulu Sungai Tengah Tahun 2026 — Anonim, 5–7 menit.",
};

export const instant = false;

export default async function SurveiPage() {
  await connection();
  const kecamatanList = getKecamatanList();

  return (
    <div className={s.shell}>
      <header className={s.top}>
        <Link href="/" className={s.brand}>
          <Logo size={30} />
          <span>
            <strong>Survei Media Sosial</strong>
            <small>Pemkab Hulu Sungai Tengah 2026</small>
          </span>
        </Link>
        <div className="row gap-2">
          <ThemeToggle />
          <span className="badge">
            <span className="dot" /> Anonim
          </span>
        </div>
      </header>
      <main className={s.main}>
        <h1 className="sr-only">
          Kuesioner Survei Efektivitas Pemanfaatan Media Sosial Pemkab HST 2026
        </h1>
        <SurveyForm kecamatanList={kecamatanList} officialAccounts={DAFTAR_AKUN_RESMI} />
      </main>
    </div>
  );
}
