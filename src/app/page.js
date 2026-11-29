import Link from "next/link";
import { connection } from "next/server";
import { isSupabaseConfigured, serviceClient } from "@/lib/supabase";
import { PERIODE } from "@/lib/survey";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import s from "./page.module.css";
import fs from "fs";
import path from "path";

export const instant = false;

async function getStats() {
  if (isSupabaseConfigured()) {
    try {
      const client = serviceClient();
      const { data, count, error } = await client
        .from("responses")
        .select("a1", { count: "exact" })
        .eq("periode", PERIODE)
        .eq("consent", true);

      if (!error && (count !== null || data)) {
        const wilSet = new Set((data || []).map((x) => x.a1).filter(Boolean));
        return {
          responden: count ?? (data ? data.length : 0),
          wilayah: wilSet.size,
        };
      }
    } catch (e) {
      console.warn("Gagal mengambil statistik responden dari Supabase:", e);
    }
  }

  // Fallback membaca .local_responses.json jika mode offline
  try {
    const p = path.join(process.cwd(), ".local_responses.json");
    if (fs.existsSync(p)) {
      const arr = JSON.parse(fs.readFileSync(p, "utf8"));
      if (Array.isArray(arr)) {
        const wilSet = new Set(arr.map((x) => x.a1).filter(Boolean));
        return {
          responden: arr.length,
          wilayah: wilSet.size,
        };
      }
    }
  } catch {}

  return { responden: 0, wilayah: 0 };
}

const SECTIONS = [
  { k: "A", t: "Identitas Responden", d: "Domisili kecamatan, kelompok umur, jenis kelamin, dan pekerjaan" },
  { k: "B", t: "Penggunaan Medsos", d: "Platform aktif, keterpaparan akun resmi, dan sumber paling dipercaya" },
  { k: "C", t: "Kualitas Konten", d: "Kesesuaian info, kejelasan bahasa, kecepatan, dan daya tarik visual (IKK)" },
  { k: "D", t: "Interaksi & Ketanggapan", d: "Frekuensi interaksi serta penanganan pertanyaan dan aduan warga" },
  { k: "E", t: "Kepercayaan & Manfaat", d: "Indeks Kepercayaan (IKP), kepuasan, kemanfaatan, dan rekomendasi" },
  { k: "F", t: "Hambatan & Harapan", d: "Kendala akses informasi, prioritas perbaikan medsos, dan saran terbuka" },
];

const GOALS = [
  { i: "◎", t: "Keterpaparan Akun Resmi", d: "Mengukur proporsi masyarakat yang terpapar dan mengikuti akun resmi Pemkab HST." },
  { i: "◇", t: "Pemetaan Platform Utama", d: "Mengidentifikasi platform yang paling efektif dan sumber informasi yang paling dipercaya." },
  { i: "⬡", t: "Kualitas Konten (IKK)", d: "Mengukur kesesuaian, kejelasan, aktualitas, dan daya tarik materi informasi daerah." },
  { i: "▣", t: "Ketanggapan Aduan & Pertanyaan", d: "Mengevaluasi kecepatan respon dan tingkat penuntasan pesan aduan dari masyarakat." },
  { i: "△", t: "Indeks Efektivitas Medsos (IEMS)", d: "Mengukur skor komposit efektivitas komunikasi publik pemerintah daerah skala 0–100." },
  { i: "✦", t: "Penyusunan Kebijakan & SOP", d: "Menyediakan data dasar faktual bagi penyusunan pedoman pengelolaan media sosial Pemkab HST." },
];

const FAQ = [
  {
    q: "Apakah saya tetap perlu mengisi jika belum pernah melihat akun medsos Pemkab HST?",
    a: "Ya, jawaban Anda sangat penting! Kuesioner ini dilengkapi alur percabangan (skip logic) otomatis sehingga pertanyaan akan langsung disesuaikan dengan pengalaman Anda.",
  },
  {
    q: "Apakah jawaban saya bisa dilacak ke diri saya?",
    a: "Tidak sama sekali. Survei ini 100% anonim, tidak menanyakan nama, NIK, nomor HP, maupun nama akun media sosial pribadi Anda. Hasil hanya disajikan dalam bentuk agregat statistik.",
  },
  {
    q: "Siapa saja yang boleh menjadi responden survei ini?",
    a: "Seluruh masyarakat umum yang bertempat tinggal di Kabupaten Hulu Sungai Tengah (11 kecamatan) maupun masyarakat di luar HST, berusia minimal 17 tahun atau sudah/pernah menikah.",
  },
  {
    q: "Bagaimana jika koneksi internet terputus saat sedang mengisi?",
    a: "Draf jawaban tersimpan otomatis di perangkat Anda. Cukup buka kembali tautan survei pada perangkat dan peramban yang sama untuk melanjutkan.",
  },
  {
    q: "Apa saja akun media sosial yang dievaluasi dalam survei ini?",
    a: "Seluruh akun resmi Pemkab Hulu Sungai Tengah serta Perangkat Daerah (dinas, badan, kecamatan) pada platform Facebook, Instagram, TikTok, YouTube, dan Saluran WhatsApp.",
  },
];

const fmt = (n) => new Intl.NumberFormat("id-ID").format(n ?? 0);

export default async function Home() {
  await connection();
  const stats = await getStats();

  return (
    <>
      <header className={s.nav}>
        <div className={`container ${s.navInner}`}>
          <Link href="/" className={s.brand} aria-label="Beranda Survei Medsos HST">
            <Logo />
            <span>
              <strong>Survei Medsos</strong>
              <small>Pemkab HST 2026</small>
            </span>
          </Link>
          <nav className={s.links} aria-label="Navigasi utama">
            <a href="#tujuan">Tujuan</a>
            <a href="#alur">Alur</a>
            <a href="#kerahasiaan">Kerahasiaan</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="row gap-2">
            <ThemeToggle />
            <Link href="/login" className="btn btn-ghost btn-sm" id="nav-login">
              Dashboard
            </Link>
            <Link href="/survei" className="btn btn-primary btn-sm" id="nav-survey">
              Isi Survei
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className={`container ${s.hero}`}>
          <div className={s.heroCopy}>
            <h1 className={`${s.h1} fade-up`}>
              Membangun <span className="grad-text">komunikasi publik</span> yang terbuka, efektif, dan terpercaya
            </h1>
            <p className={`${s.lead} fade-up delay-2`}>
              Survei Efektivitas Pemanfaatan Media Sosial sebagai Sarana Komunikasi Publik Tahun 2026 oleh Diskominfo SP Kabupaten Hulu Sungai Tengah. Aspirasi Anda menjadi data dasar penyusunan strategi konten, SOP ketanggapan aduan, dan standar layanan komunikasi publik pemerintah daerah.
            </p>
            <div className={`row gap-2 ${s.ctaRow} fade-up delay-3`}>
              <Link href="/survei" className="btn btn-primary btn-lg" id="hero-start">
                Mulai Isi Survei <span className="arrow">→</span>
              </Link>
              <a href="#alur" className="btn btn-ghost btn-lg">
                Pelajari Alur
              </a>
            </div>
            <dl className={`${s.meta} fade-up delay-4`}>
              <div>
                <dt>5–7</dt>
                <dd>menit pengisian</dd>
              </div>
              <div>
                <dt>100%</dt>
                <dd>anonim</dd>
              </div>
              <div>
                <dt>6</dt>
                <dd>seksi pertanyaan</dd>
              </div>
            </dl>
          </div>

          <aside className={`card ${s.heroCard} fade-up delay-2`} aria-label="Ringkasan kuesioner">
            <div className={s.heroCardHead}>
              <div>
                <p className="xs faint">PARTISIPASI SAAT INI</p>
                <p className={s.bigNum}>{stats ? fmt(stats.responden) : "0"}</p>
                <p className="small muted">
                  responden{stats?.wilayah ? ` dari ${fmt(stats.wilayah)} wilayah kecamatan` : " terdaftar"}
                </p>
              </div>
              <span className="badge accent">Live</span>
            </div>
            <ol className={s.sectionList}>
              {SECTIONS.map((x) => (
                <li key={x.k}>
                  <span className={s.secKey}>{x.k}</span>
                  <span>
                    <strong>{x.t}</strong>
                    <small>{x.d}</small>
                  </span>
                </li>
              ))}
            </ol>
          </aside>
        </section>

        {/* TUJUAN */}
        <section id="tujuan" className={`container ${s.section}`}>
          <div className={s.sectionHead}>
            <span className="badge accent">Tujuan Survei</span>
            <h2>Data dasar komunikasi publik berbasis bukti</h2>
            <p className="muted">
              Menyediakan data baseline yang terukur dan dapat dipertanggungjawabkan mengenai efektivitas media sosial pemerintah daerah dari sudut pandang masyarakat sebagai penerima informasi.
            </p>
          </div>
          <div className={s.goalGrid}>
            {GOALS.map((g, i) => (
              <article key={g.t} className={`card ${s.goal}`} style={{ animationDelay: `${i * 60}ms` }}>
                <span className={s.goalIcon} aria-hidden="true">
                  {g.i}
                </span>
                <h3>{g.t}</h3>
                <p className="muted small">{g.d}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ALUR */}
        <section id="alur" className={`container ${s.section}`}>
          <div className={s.sectionHead}>
            <span className="badge">Alur Pengisian</span>
            <h2>Empat langkah mudah</h2>
          </div>
          <ol className={s.steps}>
            {[
              ["Persetujuan", "Baca penjelasan singkat dan nyatakan kesediaan berpartisipasi sukarela."],
              ["Identitas umum", "Pilih domisili kecamatan dan karakteristik usia serta pekerjaan."],
              ["Isi kuesioner", "Pertanyaan otomatis menyesuaikan pengalaman Anda terhadap akun medsos Pemkab HST."],
              ["Selesai", "Kirim kuesioner. Terima kasih banyak atas kontribusi Anda!"],
            ].map(([t, d], i) => (
              <li key={t} className={s.step}>
                <span className={s.stepNum}>{String(i + 1).padStart(2, "0")}</span>
                <h3>{t}</h3>
                <p className="muted small">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* KERAHASIAAN */}
        <section id="kerahasiaan" className={`container ${s.section}`}>
          <div className={`card ${s.privacy}`}>
            <div>
              <span className="badge">Kerahasiaan Terjamin</span>
              <h2>Jawaban Anda aman dan dilindungi undang-undang</h2>
              <p className="muted">
                Dijamin sesuai Undang-Undang Nomor 16 Tahun 1997 tentang Statistik dan Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi. Data hanya dipakai untuk analisis statistik.
              </p>
            </div>
            <ul className={s.checks}>
              <li>Diselenggarakan secara resmi oleh Diskominfo SP Kabupaten Hulu Sungai Tengah</li>
              <li>100% anonim: tidak meminta nama, NIK, nomor HP, atau nama akun pribadi</li>
              <li>Hanya hasil agregat yang dipublikasikan dalam laporan dan dashboard</li>
              <li>Sel tabel &lt; 5 responden disamarkan atau digabung untuk menjaga privasi</li>
              <li>Data mentah individual hanya dapat diakses oleh tim pengolah data resmi</li>
              <li>Tersedia tombol daftar akun resmi untuk memverifikasi akun dinas Pemkab HST</li>
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className={`container ${s.section} ${s.faqWrap}`}>
          <div className={s.sectionHead}>
            <span className="badge accent">FAQ</span>
            <h2>Pertanyaan yang sering diajukan</h2>
          </div>
          <div className={s.faq}>
            {FAQ.map((f) => (
              <details key={f.q} className={`card ${s.faqItem}`}>
                <summary>{f.q}</summary>
                <p className="muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className={`container ${s.section}`}>
          <div className={s.cta}>
            <h2>Suara Anda menentukan kualitas komunikasi publik kita</h2>
            <p>Hanya membutuhkan waktu 5–7 menit. Bagikan juga tautan ini kepada keluarga, kerabat, dan warga lainnya.</p>
            <Link href="/survei" className="btn btn-primary btn-lg" id="cta-start">
              Mulai Isi Survei Sekarang <span className="arrow">→</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div className={`container ${s.footerInner}`}>
          <div className="row gap-2">
            <Logo size={30} />
            <div>
              <strong>Dinas Komunikasi, Informatika, Statistik dan Persandian</strong>
              <p className="small faint">Kabupaten Hulu Sungai Tengah · Jalan Perintis Kemerdekaan, Desa Benawa Tengah</p>
            </div>
          </div>
          <p className="small faint">Statistik Sektoral · Satu Data HST · Bidang Data dan Statistik · © {PERIODE}</p>
        </div>
      </footer>
    </>
  );
}
