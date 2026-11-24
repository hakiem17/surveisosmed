"use client";
import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import gsap from "gsap";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getIndeksCategory } from "@/lib/survey";
import s from "./dashboard.module.css";

/* ------------------------------------------------------------------ */
/* GSAP Animated Counter Component                                    */
/* ------------------------------------------------------------------ */
function GsapCounter({ value, decimals = 0, suffix = "" }) {
  const elRef = useRef(null);
  const prevVal = useRef(0);

  useEffect(() => {
    if (!elRef.current) return;
    const target = Number(value) || 0;
    const state = { val: prevVal.current };

    const tween = gsap.to(state, {
      val: target,
      duration: 0.8,
      ease: "power2.out",
      onUpdate: () => {
        if (elRef.current) {
          elRef.current.textContent = state.val.toFixed(decimals) + suffix;
        }
      },
      onComplete: () => {
        prevVal.current = target;
      },
    });

    return () => tween.kill();
  }, [value, decimals, suffix]);

  return <span ref={elRef}>{Number(value || 0).toFixed(decimals) + suffix}</span>;
}

const MENU_ITEMS = [
  { id: "resume", label: "Resume Semua Indikator", icon: "📑", desc: "Ringkasan pilar I-01 s/d I-16" },
  { id: "resume_wilayah", label: "Resume Wilayah / Kecamatan", icon: "🗺️", desc: "Statistik per kecamatan & domisili" },
  { id: "overview", label: "Ringkasan Eksekutif", icon: "📊", desc: "KPI utama, IEMS, IKK, IKP & kepuasan" },
  { id: "platform", label: "Platform & Sumber Info", icon: "📱", desc: "Platform aktif, utama & kepercayaan" },
  { id: "content", label: "Kualitas & Relevansi Konten", icon: "✨", desc: "IKK, jenis info & frekuensi lihat" },
  { id: "interaction", label: "Interaksi & Ketanggapan", icon: "💬", desc: "Like/share, aduan & kepuasan" },
  { id: "indicators", label: "16 Indikator KAK", icon: "📋", desc: "Matriks resmi Tabel 10 I-01 s/d I-16" },
  { id: "responses", label: "Data Mikro Responden", icon: "👥", desc: "Tabel respons dengan paging & hapus" },
  { id: "accounts", label: "Daftar Akun Resmi", icon: "🏛️", desc: "90 akun resmi menurut platform (Lamp. 5)" },
];

export default function DashboardClient({ initialData }) {
  const router = useRouter();
  const {
    responses: rawResponses = [],
    kecamatanList = [],
    officialAccounts = [],
    userEmail,
    isLiveDb,
    isSampleData,
  } = initialData;

  const [activePage, setActivePage] = useState("resume");
  const [selectedKecamatan, setSelectedKecamatan] = useState("all");
  const [selectedKlaster, setSelectedKlaster] = useState("all");
  const [respList, setRespList] = useState(rawResponses);
  const [deletingId, setDeletingId] = useState(null);

  // Pagination states
  const [respPage, setRespPage] = useState(1);
  const RESP_PER_PAGE = 8;

  const [indPage, setIndPage] = useState(1);
  const IND_PER_PAGE = 8;

  const [accSearch, setAccSearch] = useState("");
  const [accPlatformFilter, setAccPlatformFilter] = useState("all");
  const [accPage, setAccPage] = useState(1);
  const ACC_PER_PAGE = 10;
  const [accountList, setAccountList] = useState(officialAccounts);
  const [showAddAccModal, setShowAddAccModal] = useState(false);
  const [newAccForm, setNewAccForm] = useState({
    instansi: "",
    platform: "Instagram",
    username: "",
    url: "",
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("surveimedsos-custom-accounts");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          /* eslint-disable react-hooks/set-state-in-effect */
          setAccountList(parsed);
          /* eslint-enable react-hooks/set-state-in-effect */
        }
      }
    } catch {}
  }, []);

  const kecMap = useMemo(() => {
    return Object.fromEntries(kecamatanList.map((k) => [k.id, k.nama]));
  }, [kecamatanList]);

  // Filtered responses
  const filtered = useMemo(() => {
    return respList.filter((r) => {
      if (!r.consent) return false;
      if (selectedKecamatan !== "all" && r.a1 !== selectedKecamatan) return false;
      if (selectedKlaster !== "all" && String(r.klaster) !== selectedKlaster) return false;
      return true;
    });
  }, [respList, selectedKecamatan, selectedKlaster]);

  // Kalkulasi 16 Indikator Resmi (I-01 s/d I-16)
  const metrics = useMemo(() => {
    const total = filtered.length;
    if (total === 0) {
      return {
        total: 0,
        userMedsos: 0,
        pctUserMedsos: 0,
        klaster12: 0,
        pctKeterpaparan: 0,
        klaster1: 0,
        pctPengikut: 0,
        pctMedsosResmiPercaya: 0,
        rutinUsers: 0,
        pctRutin: 0,
        avgIkk: 0,
        ikkCategory: "—",
        aktifInteraksi: 0,
        pctAktifInteraksi: 0,
        pernahAduan: 0,
        tuntasAduan: 0,
        pctTanggapan: 0,
        avgKepuasanTanggapan: 0,
        avgIkp: 0,
        ikpCategory: "—",
        avgSk: 0,
        avgSm: 0,
        avgIems: 0,
        iemsCategory: "—",
        pctRekomendasi: 0,
        platformCounts: {},
        platformUtamaCounts: {},
        sumberPercayaCounts: {},
        infoDibutuhkanCounts: {},
        hambatanCounts: {},
        harapanCounts: {},
        c3Subscores: { c3_1: 0, c3_2: 0, c3_3: 0, c3_4: 0 },
      };
    }

    const isMedsosUser = (r) => {
      if (Array.isArray(r.b1)) return !r.b1.includes("tidak_menggunakan");
      if (typeof r.b1 === "string") return !r.b1.includes("tidak_menggunakan");
      return true;
    };
    const medsosUsers = filtered.filter(isMedsosUser);
    const userMedsos = medsosUsers.length;
    const pctUserMedsos = (userMedsos / total) * 100;

    const kl12 = filtered.filter((r) => r.klaster === 1 || r.klaster === 2);
    const klaster12Count = kl12.length;
    const pctKeterpaparan = userMedsos > 0 ? (klaster12Count / userMedsos) * 100 : 0;

    const kl1 = filtered.filter((r) => r.klaster === 1);
    const klaster1Count = kl1.length;
    const pctPengikut = userMedsos > 0 ? (klaster1Count / userMedsos) * 100 : 0;

    const percayaMedsos = filtered.filter((r) => r.b4 === "medsos_resmi").length;
    const pctMedsosResmiPercaya = (percayaMedsos / total) * 100;

    const rutin = kl12.filter((r) => r.c1 === "harian" || r.c1 === "mingguan").length;
    const pctRutin = klaster12Count > 0 ? (rutin / klaster12Count) * 100 : 0;

    // Skor IKK
    const ikkList = kl12.map((r) => r.skor_ikk).filter((v) => typeof v === "number");
    const avgIkk = ikkList.length > 0 ? ikkList.reduce((a, b) => a + b, 0) / ikkList.length : 0;

    // Subscores C3
    const norm = (v) => (v ? ((Number(v) - 1) / 4) * 100 : null);
    const calcSub = (key) => {
      const arr = kl12.map((r) => norm(r[key])).filter((v) => v !== null);
      return arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    };
    const c3Subscores = {
      c3_1: calcSub("c3_1"),
      c3_2: calcSub("c3_2"),
      c3_3: calcSub("c3_3"),
      c3_4: calcSub("c3_4"),
    };

    // Interaksi
    const aktifInteraksi = kl12.filter((r) => r.d1 === "sering" || r.d1 === "kadang").length;
    const pctAktifInteraksi = klaster12Count > 0 ? (aktifInteraksi / klaster12Count) * 100 : 0;

    // Aduan
    const aduanList = kl12.filter((r) => r.d2 === "pernah");
    const pernahAduan = aduanList.length;
    const ditanggapiList = aduanList.filter((r) => r.d3 === "tuntas" || r.d3 === "belum_tuntas");
    const pctTanggapan = pernahAduan > 0 ? (ditanggapiList.length / pernahAduan) * 100 : 0;

    const kepuasanTanggapanList = ditanggapiList.map((r) => norm(r.d4)).filter((v) => v !== null);
    const avgKepuasanTanggapan =
      kepuasanTanggapanList.length > 0
        ? kepuasanTanggapanList.reduce((a, b) => a + b, 0) / kepuasanTanggapanList.length
        : 0;

    // Skor IKP, SK, SM, IEMS
    const ikpList = kl12.map((r) => r.skor_ikp).filter((v) => typeof v === "number");
    const avgIkp = ikpList.length > 0 ? ikpList.reduce((a, b) => a + b, 0) / ikpList.length : 0;

    const skList = kl12.map((r) => r.skor_sk).filter((v) => typeof v === "number");
    const avgSk = skList.length > 0 ? skList.reduce((a, b) => a + b, 0) / skList.length : 0;

    const smList = kl12.map((r) => r.skor_sm).filter((v) => typeof v === "number");
    const avgSm = smList.length > 0 ? smList.reduce((a, b) => a + b, 0) / smList.length : 0;

    const iemsList = kl12.map((r) => r.skor_iems).filter((v) => typeof v === "number");
    const avgIems = iemsList.length > 0 ? iemsList.reduce((a, b) => a + b, 0) / iemsList.length : 0;

    const rekomendasi = kl12.filter((r) => r.e4 === "bersedia").length;
    const pctRekomendasi = klaster12Count > 0 ? (rekomendasi / klaster12Count) * 100 : 0;

    // Frekuensi agregat
    const platformCounts = {};
    const platformUtamaCounts = {};
    const sumberPercayaCounts = {};
    const infoDibutuhkanCounts = {};
    const hambatanCounts = {};
    const harapanCounts = {};

    filtered.forEach((r) => {
      if (Array.isArray(r.b1)) {
        r.b1.forEach((p) => {
          platformCounts[p] = (platformCounts[p] || 0) + 1;
        });
      }
      if (r.b3) platformUtamaCounts[r.b3] = (platformUtamaCounts[r.b3] || 0) + 1;
      if (r.b4) sumberPercayaCounts[r.b4] = (sumberPercayaCounts[r.b4] || 0) + 1;
      if (Array.isArray(r.c2)) {
        r.c2.forEach((inf) => {
          infoDibutuhkanCounts[inf] = (infoDibutuhkanCounts[inf] || 0) + 1;
        });
      }
      if (Array.isArray(r.f1)) {
        r.f1.forEach((h) => {
          hambatanCounts[h] = (hambatanCounts[h] || 0) + 1;
        });
      }
      if (Array.isArray(r.f2)) {
        r.f2.forEach((hr) => {
          harapanCounts[hr] = (harapanCounts[hr] || 0) + 1;
        });
      }
    });

    return {
      total,
      userMedsos,
      pctUserMedsos,
      klaster12: klaster12Count,
      pctKeterpaparan,
      klaster1: klaster1Count,
      pctPengikut,
      pctMedsosResmiPercaya,
      rutinUsers: rutin,
      pctRutin,
      avgIkk,
      ikkCategory: getIndeksCategory(avgIkk),
      aktifInteraksi,
      pctAktifInteraksi,
      pernahAduan,
      tuntasAduan: ditanggapiList.length,
      pctTanggapan,
      avgKepuasanTanggapan,
      avgIkp,
      ikpCategory: getIndeksCategory(avgIkp),
      avgSk,
      avgSm,
      avgIems,
      iemsCategory: getIndeksCategory(avgIems),
      pctRekomendasi,
      platformCounts,
      platformUtamaCounts,
      sumberPercayaCounts,
      infoDibutuhkanCounts,
      hambatanCounts,
      harapanCounts,
      c3Subscores,
    };
  }, [filtered]);

  // 16 Indikator List untuk Matriks
  const indicatorRows = useMemo(() => {
    return [
      {
        kode: "I-01",
        nama: "Proporsi Responden Pengguna Media Sosial",
        nilai: `${metrics.pctUserMedsos.toFixed(1)}%`,
        target: "> 85%",
        sumber: "Butir B1",
        status: metrics.pctUserMedsos >= 80 ? "Memenuhi" : "Perhatian",
      },
      {
        kode: "I-02",
        nama: "Tingkat Keterpaparan Akun Resmi Pemkab",
        nilai: `${metrics.pctKeterpaparan.toFixed(1)}%`,
        target: "> 70%",
        sumber: "Butir B2 (Klaster 1 & 2)",
        status: metrics.pctKeterpaparan >= 65 ? "Memenuhi" : "Perhatian",
      },
      {
        kode: "I-03",
        nama: "Proporsi Pengikut (Follower) Akun Resmi",
        nilai: `${metrics.pctPengikut.toFixed(1)}%`,
        target: "> 50%",
        sumber: "Butir B2 (Klaster 1)",
        status: metrics.pctPengikut >= 45 ? "Memenuhi" : "Perhatian",
      },
      {
        kode: "I-04",
        nama: "Sebaran Platform Medsos & Platform Utama",
        nilai: "Multi-platform",
        target: "Mapping",
        sumber: "Butir B1 & B3",
        status: "Tercatat",
      },
      {
        kode: "I-05",
        nama: "Medsos Resmi sebagai Sumber Paling Dipercaya",
        nilai: `${metrics.pctMedsosResmiPercaya.toFixed(1)}%`,
        target: "> 40%",
        sumber: "Butir B4",
        status: metrics.pctMedsosResmiPercaya >= 35 ? "Memenuhi" : "Perhatian",
      },
      {
        kode: "I-06",
        nama: "Proporsi Pengakses Rutin Konten Akun",
        nilai: `${metrics.pctRutin.toFixed(1)}%`,
        target: "> 60%",
        sumber: "Butir C1",
        status: metrics.pctRutin >= 55 ? "Memenuhi" : "Perhatian",
      },
      {
        kode: "I-07",
        nama: "Sebaran Jenis Informasi yang Paling Dibutuhkan",
        nilai: "Maks. 3 opsi",
        target: "Prioritas",
        sumber: "Butir C2",
        status: "Tercatat",
      },
      {
        kode: "I-08",
        nama: "Indeks Kualitas Konten (IKK)",
        nilai: `${metrics.avgIkk.toFixed(1)} / 100`,
        target: "≥ 70.0",
        sumber: "Butir C3.1 – C3.4",
        status: metrics.avgIkk >= 70 ? "Tinggi" : metrics.avgIkk >= 40 ? "Sedang" : "Rendah",
      },
      {
        kode: "I-09",
        nama: "Proporsi Responden yang Aktif Berinteraksi",
        nilai: `${metrics.pctAktifInteraksi.toFixed(1)}%`,
        target: "> 45%",
        sumber: "Butir D1",
        status: metrics.pctAktifInteraksi >= 40 ? "Memenuhi" : "Perhatian",
      },
      {
        kode: "I-10",
        nama: "Tingkat Tanggapan atas Pertanyaan / Aduan",
        nilai: `${metrics.pctTanggapan.toFixed(1)}%`,
        target: "> 80%",
        sumber: "Butir D2 & D3",
        status: metrics.pctTanggapan >= 75 ? "Memenuhi" : "Perhatian",
      },
      {
        kode: "I-11",
        nama: "Tingkat Kepuasan atas Tanggapan Aduan",
        nilai: `${metrics.avgKepuasanTanggapan.toFixed(1)} / 100`,
        target: "≥ 70.0",
        sumber: "Butir D4",
        status: metrics.avgKepuasanTanggapan >= 70 ? "Tinggi" : "Sedang",
      },
      {
        kode: "I-12",
        nama: "Indeks Kepercayaan terhadap Info Akun (IKP)",
        nilai: `${metrics.avgIkp.toFixed(1)} / 100`,
        target: "≥ 70.0",
        sumber: "Butir E1",
        status: metrics.avgIkp >= 70 ? "Tinggi" : metrics.avgIkp >= 40 ? "Sedang" : "Rendah",
      },
      {
        kode: "I-13",
        nama: "Indeks Efektivitas Media Sosial (IEMS)",
        nilai: `${metrics.avgIems.toFixed(1)} / 100`,
        target: "≥ 70.0",
        sumber: "Komposit IKK, IKP, SK, SM",
        status: metrics.avgIems >= 70 ? "Tinggi" : metrics.avgIems >= 40 ? "Sedang" : "Rendah",
      },
      {
        kode: "I-14",
        nama: "Proporsi Bersedia Merekomendasikan Akun",
        nilai: `${metrics.pctRekomendasi.toFixed(1)}%`,
        target: "> 75%",
        sumber: "Butir E4",
        status: metrics.pctRekomendasi >= 70 ? "Memenuhi" : "Perhatian",
      },
      {
        kode: "I-15",
        nama: "Sebaran Hambatan Utama Memperoleh Informasi",
        nilai: "Maks. 3 opsi",
        target: "Mitigasi",
        sumber: "Butir F1",
        status: "Tercatat",
      },
      {
        kode: "I-16",
        nama: "Sebaran Harapan Perbaikan Layanan Medsos",
        nilai: "Maks. 3 opsi",
        target: "Rencana Aksi",
        sumber: "Butir F2",
        status: "Tercatat",
      },
    ];
  }, [metrics]);

  // Resume Wilayah / Kecamatan Breakdown
  const wilayahBreakdown = useMemo(() => {
    const map = {};
    kecamatanList.forEach((k) => {
      map[k.id] = { id: k.id, nama: k.nama, dalam_hst: k.dalam_hst, count: 0, sumIems: 0, countIems: 0 };
    });

    filtered.forEach((r) => {
      if (!map[r.a1]) {
        map[r.a1] = { id: r.a1, nama: r.a1 || "Tidak Disebutkan", dalam_hst: false, count: 0, sumIems: 0, countIems: 0 };
      }
      map[r.a1].count += 1;
      if (typeof r.skor_iems === "number") {
        map[r.a1].sumIems += r.skor_iems;
        map[r.a1].countIems += 1;
      }
    });

    return Object.values(map).map((w) => ({
      ...w,
      avgIems: w.countIems > 0 ? (w.sumIems / w.countIems).toFixed(1) : "—",
      pctOfTotal: metrics.total > 0 ? ((w.count / metrics.total) * 100).toFixed(1) : 0,
    }));
  }, [kecamatanList, filtered, metrics.total]);

  // Hapus Respons
  const handleDeleteResp = async (id) => {
    if (!confirm("Apakah Anda yakin ingin menghapus respon ini?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/responses?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setRespList((prev) => prev.filter((r) => r.id !== id));
      } else {
        alert("Gagal menghapus respon.");
      }
    } catch {
      alert("Terjadi kesalahan jaringan.");
    } finally {
      setDeletingId(null);
    }
  };

  const pagedResponses = useMemo(() => {
    const start = (respPage - 1) * RESP_PER_PAGE;
    return filtered.slice(start, start + RESP_PER_PAGE);
  }, [filtered, respPage]);

  const totalRespPages = Math.ceil(filtered.length / RESP_PER_PAGE) || 1;

  const accPlatformCounts = useMemo(() => {
    const counts = { all: accountList.length, Instagram: 0, TikTok: 0, Facebook: 0, YouTube: 0 };
    accountList.forEach((a) => {
      counts[a.platform] = (counts[a.platform] || 0) + 1;
    });
    return counts;
  }, [accountList]);

  const filteredAccounts = useMemo(() => {
    return accountList.filter((a) => {
      const matchPlatform = accPlatformFilter === "all" || a.platform === accPlatformFilter;
      if (!matchPlatform) return false;
      if (!accSearch.trim()) return true;
      const q = accSearch.toLowerCase();
      return (
        a.instansi.toLowerCase().includes(q) ||
        a.platform.toLowerCase().includes(q) ||
        (a.username && a.username.toLowerCase().includes(q)) ||
        (a.url && a.url.toLowerCase().includes(q))
      );
    });
  }, [accountList, accSearch, accPlatformFilter]);

  const pagedAccounts = useMemo(() => {
    const start = (accPage - 1) * ACC_PER_PAGE;
    return filteredAccounts.slice(start, start + ACC_PER_PAGE);
  }, [filteredAccounts, accPage]);

  const totalAccPages = Math.ceil(filteredAccounts.length / ACC_PER_PAGE) || 1;

  const handleAddAccount = (e) => {
    e.preventDefault();
    if (!newAccForm.instansi.trim() || !newAccForm.username.trim()) {
      alert("Mohon isi nama instansi dan nama akun / username.");
      return;
    }
    const newEntry = {
      id: Date.now(),
      no_instansi: accountList.length + 1,
      instansi: newAccForm.instansi.trim(),
      platform: newAccForm.platform,
      username: newAccForm.username.trim(),
      url: newAccForm.url.trim() || "#",
    };
    const updated = [newEntry, ...accountList];
    setAccountList(updated);
    try {
      localStorage.setItem("surveimedsos-custom-accounts", JSON.stringify(updated));
    } catch {}
    setShowAddAccModal(false);
    setNewAccForm({ instansi: "", platform: "Instagram", username: "", url: "" });
    setAccPlatformFilter(newEntry.platform);
    setAccPage(1);
  };

  const getPlatformBadgeClass = (platform) => {
    if (platform === "Instagram") return s.badgeIg;
    if (platform === "TikTok") return s.badgeTt;
    if (platform === "Facebook") return s.badgeFb;
    if (platform === "YouTube") return s.badgeYt;
    return "badge";
  };

  return (
    <div className={s.appFrame}>
      {/* SIDEBAR */}
      <aside className={s.sidebar}>
        <div className={s.sideHead}>
          <div className={s.sideBrand}>
            <Logo size={28} />
            <div style={{ minWidth: 0, flex: 1, overflow: "hidden" }}>
              <strong>Survei Medsos HST</strong>
              <small>Pemkab HST · Periode 2026</small>
            </div>
          </div>
          <div className={s.statusBadgeRow}>
            <span className={`badge ${isLiveDb ? "" : "accent"}`}>
              {isLiveDb ? "● Supabase Live" : isSampleData ? "Demo Sintetis" : "● Penyimpanan Lokal"}
            </span>
          </div>
        </div>

        <nav className={s.sideNav} aria-label="Menu Dasbor">
          <span className={s.navSectionLabel}>PEMANTAUAN RESMI</span>
          {MENU_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                className={`${s.navBtn} ${isActive ? s.navBtnActive : ""}`}
                onClick={() => setActivePage(item.id)}
                whileTap={{ scale: 0.98 }}
                title={`${item.label} — ${item.desc}`}
              >
                <span className={s.navIcon}>{item.icon}</span>
                <div className={s.navText}>
                  <strong className={s.navTitle}>{item.label}</strong>
                  <small className={s.navDesc}>{item.desc}</small>
                </div>
                {isActive && (
                  <motion.div
                    layoutId="activeNavIndicator"
                    style={{
                      position: "absolute",
                      left: 0,
                      top: "15%",
                      bottom: "15%",
                      width: 3,
                      borderRadius: "0 4px 4px 0",
                      background: "var(--primary)",
                      boxShadow: "0 0 10px var(--primary)",
                    }}
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
        </nav>

        <div className={s.sideFoot}>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", justifyContent: "space-between" }}>
            <ThemeToggle compact={true} />
            <motion.a
              href="/api/export"
              className="btn btn-primary btn-sm"
              download
              whileTap={{ scale: 0.97 }}
              style={{ whiteSpace: "nowrap", flex: 1, textAlign: "center", justifyContent: "center" }}
            >
              ⬇ Ekspor CSV
            </motion.a>
          </div>
          {userEmail && (
            <p
              className="xs faint"
              style={{
                marginTop: "4px",
                textAlign: "center",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
              title={userEmail}
            >
              {userEmail}
            </p>
          )}
        </div>
      </aside>

      {/* MAIN PANE */}
      <main className={s.mainPane}>
        {/* TOP TOOLBAR */}
        <header className={s.headerBar}>
          <div className={s.pageHeading}>
            <h2>{MENU_ITEMS.find((m) => m.id === activePage)?.label || "Dasbor Eksekutif"}</h2>
          </div>

          <div className={s.toolbarFilters}>
            <div className={s.filterField}>
              <span className="xs muted">Wilayah:</span>
              <select
                className="select"
                value={selectedKecamatan}
                onChange={(e) => {
                  setSelectedKecamatan(e.target.value);
                  setRespPage(1);
                }}
                style={{ fontSize: "0.82rem", padding: "6px 10px", minWidth: "160px" }}
              >
                <option value="all">Semua Wilayah ({metrics.total})</option>
                {kecamatanList.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}
                  </option>
                ))}
              </select>
            </div>

            <div className={s.filterField}>
              <span className="xs muted">Klaster:</span>
              <select
                className="select"
                value={selectedKlaster}
                onChange={(e) => {
                  setSelectedKlaster(e.target.value);
                  setRespPage(1);
                }}
                style={{ fontSize: "0.82rem", padding: "6px 10px" }}
              >
                <option value="all">Semua Klaster</option>
                <option value="1">Klaster 1 (Follower)</option>
                <option value="2">Klaster 2 (Pernah Melihat)</option>
                <option value="3">Klaster 3 (Belum / Non-Medsos)</option>
              </select>
            </div>

            <div className="row gap-1" style={{ marginLeft: "6px" }}>
              <Link href="/" className="btn btn-ghost btn-sm" style={{ fontSize: "0.8rem", padding: "6px 10px" }}>
                Beranda
              </Link>
              <Link href="/survei" className="btn btn-ghost btn-sm" style={{ fontSize: "0.8rem", padding: "6px 10px" }}>
                Kuesioner
              </Link>
            </div>
          </div>
        </header>

        {/* NOTIFIKASI DEMO BANNER */}
        {isSampleData && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            style={{
              padding: "8px 24px",
              background: "hsla(232, 86%, 68%, 0.12)",
              borderBottom: "1px solid var(--border)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "0.82rem",
            }}
          >
            <span style={{ color: "var(--badge-accent-text)" }}>
              ✨ <strong>Mode Pratinjau Tampilan Baru (Data Simulasi KAK 2026):</strong> Visualisasi seluruh 16 Indikator Media Sosial Pemkab HST. Data lapangan riil akan otomatis aktif saat Supabase tersinkronisasi.
            </span>
            <span className="badge accent" style={{ fontSize: "0.72rem" }}>
              120 Sampel
            </span>
          </motion.div>
        )}

        {/* VIEW CONTAINER DENGAN ANIMASI TRANSISI */}
        <div className={s.viewContainer}>
          <AnimatePresence mode="wait">
            {/* 1. RESUME SEMUA INDIKATOR (6 PILAR RESMI KAK) */}
            {activePage === "resume" && (
              <motion.div
                key="page-resume"
                className={s.screenGridResume}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                {/* PILAR 1: KETERPAPARAN & PENGIKUT */}
                <motion.div
                  className={s.pillarCard}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                >
                  <div className={s.pillarHead}>
                    <span className="badge">Pilar 1 · Jangkauan & Keterpaparan</span>
                    <h4>Akses Media Sosial & Akun Pemkab</h4>
                  </div>
                  <div className={s.pillarBigScore}>
                    <span className={s.scoreBig}>
                      <GsapCounter value={metrics.pctUserMedsos} decimals={1} suffix="%" />
                    </span>
                    <div>
                      <strong className="small">I-01 Pengguna Medsos</strong>
                      <p className="xs faint">
                        {metrics.userMedsos} dari {metrics.total} responden
                      </p>
                    </div>
                  </div>
                  <div className={s.pillarMetrics}>
                    <div className={s.metricHighlight}>
                      <div>
                        <span className="xs faint">I-02 Keterpaparan Akun Resmi</span>
                        <p className="small">Pernah melihat / mengikuti</p>
                      </div>
                      <strong style={{ color: "var(--primary)" }}>
                        <GsapCounter value={metrics.pctKeterpaparan} decimals={1} suffix="%" />
                      </strong>
                    </div>
                    <div className={s.metricHighlight}>
                      <div>
                        <span className="xs faint">I-03 Proporsi Pengikut (Follower)</span>
                        <p className="small">Mengikuti minimal 1 akun resmi</p>
                      </div>
                      <strong style={{ color: "var(--accent)" }}>
                        <GsapCounter value={metrics.pctPengikut} decimals={1} suffix="%" />
                      </strong>
                    </div>
                  </div>
                </motion.div>

                {/* PILAR 2: PLATFORM & KEPERCAYAAN */}
                <motion.div
                  className={s.pillarCard}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                >
                  <div className={s.pillarHead}>
                    <span className="badge accent">Pilar 2 · Saluran & Kepercayaan</span>
                    <h4>Platform Utama & Sumber Berita</h4>
                  </div>
                  <div className={s.pillarBigScore}>
                    <span className={s.scoreBig} style={{ color: "var(--accent)" }}>
                      <GsapCounter value={metrics.pctMedsosResmiPercaya} decimals={1} suffix="%" />
                    </span>
                    <div>
                      <strong className="small">I-05 Sumber Paling Dipercaya</strong>
                      <p className="xs faint">Memilih medsos resmi Pemkab HST</p>
                    </div>
                  </div>
                  <div className={s.pillarMetrics}>
                    <span className="xs faint" style={{ marginBottom: 2 }}>
                      I-04 Platform Terpopuler Digunakan (B1)
                    </span>
                    {Object.entries(metrics.platformCounts)
                      .slice(0, 3)
                      .map(([p, cnt]) => {
                        const pct = metrics.total > 0 ? (cnt / metrics.total) * 100 : 0;
                        return (
                          <div key={p} className={s.barItemCompact}>
                            <div className={s.barHeader}>
                              <span className="xs capitalize">{p}</span>
                              <span className="xs font-mono">{pct.toFixed(0)}%</span>
                            </div>
                            <div className={s.barTrackCompact}>
                              <motion.div
                                className={s.barFillCompact}
                                initial={{ width: 0 }}
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 0.8, ease: "easeOut" }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </motion.div>

                {/* PILAR 3: KUALITAS KONTEN (IKK) */}
                <motion.div
                  className={s.pillarCard}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                >
                  <div className={s.pillarHead}>
                    <span className="badge">Pilar 3 · Kualitas Informasi</span>
                    <h4>I-08 Indeks Kualitas Konten (IKK)</h4>
                  </div>
                  <div className={s.pillarBigScore}>
                    <span className={s.scoreBig}>
                      <GsapCounter value={metrics.avgIkk} decimals={1} />
                    </span>
                    <div>
                      <span className={`badge ${metrics.avgIkk >= 70 ? "" : "warn"}`}>
                        Kategori {metrics.ikkCategory}
                      </span>
                      <p className="xs faint" style={{ marginTop: 2 }}>
                        Skor komposit C3.1 s/d C3.4 skala 0–100
                      </p>
                    </div>
                  </div>
                  <div className={s.subScoreRow}>
                    <div className={s.subScore}>
                      <span className="xs faint">Kesesuaian</span>
                      <strong>{metrics.c3Subscores.c3_1.toFixed(1)}</strong>
                    </div>
                    <div className={s.subScore}>
                      <span className="xs faint">Kemudahan</span>
                      <strong>{metrics.c3Subscores.c3_2.toFixed(1)}</strong>
                    </div>
                    <div className={s.subScore}>
                      <span className="xs faint">Kecepatan</span>
                      <strong>{metrics.c3Subscores.c3_3.toFixed(1)}</strong>
                    </div>
                    <div className={s.subScore}>
                      <span className="xs faint">Daya Tarik</span>
                      <strong>{metrics.c3Subscores.c3_4.toFixed(1)}</strong>
                    </div>
                  </div>
                  <div className={s.metricLine} style={{ marginTop: "auto" }}>
                    <span className="xs muted">I-06 Pengakses Rutin Konten (C1)</span>
                    <strong style={{ color: "var(--primary)" }}>{metrics.pctRutin.toFixed(1)}%</strong>
                  </div>
                </motion.div>

                {/* PILAR 4: INTERAKSI & KETANGGAPAN */}
                <motion.div
                  className={s.pillarCard}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                >
                  <div className={s.pillarHead}>
                    <span className="badge accent">Pilar 4 · Dialog & Aduan</span>
                    <h4>Interaksi & Penyelesaian Aduan</h4>
                  </div>
                  <div className={s.pillarBigScore}>
                    <span className={s.scoreBig} style={{ color: "var(--primary)" }}>
                      <GsapCounter value={metrics.pctTanggapan} decimals={1} suffix="%" />
                    </span>
                    <div>
                      <strong className="small">I-10 Ketanggapan Aduan</strong>
                      <p className="xs faint">
                        {metrics.tuntasAduan} tertangani dari {metrics.pernahAduan} pesan
                      </p>
                    </div>
                  </div>
                  <div className={s.pillarMetrics}>
                    <div className={s.metricHighlight}>
                      <div>
                        <span className="xs faint">I-09 Aktif Berinteraksi (D1)</span>
                        <p className="small">Like, komentar, atau bagikan</p>
                      </div>
                      <strong style={{ color: "var(--primary)" }}>{metrics.pctAktifInteraksi.toFixed(1)}%</strong>
                    </div>
                    <div className={s.metricHighlight}>
                      <div>
                        <span className="xs faint">I-11 Kepuasan Tanggapan (D4)</span>
                        <p className="small">Kecepatan & kejelasan jawaban</p>
                      </div>
                      <strong style={{ color: "var(--accent)" }}>
                        {metrics.avgKepuasanTanggapan.toFixed(1)}/100
                      </strong>
                    </div>
                  </div>
                </motion.div>

                {/* PILAR 5: INDEKS EFEKTIVITAS MEDSOS (IEMS) */}
                <motion.div
                  className={s.pillarCard}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  style={{
                    borderColor: "hsla(168, 76%, 48%, 0.4)",
                    background: "linear-gradient(180deg, rgba(46, 230, 192, 0.08), rgba(15, 23, 41, 0.6))",
                  }}
                >
                  <div className={s.pillarHead}>
                    <span className="badge" style={{ background: "var(--primary)", color: "#04121a" }}>
                      ★ Pilar 5 · Indeks Utama KAK
                    </span>
                    <h4>I-13 Indeks Efektivitas Medsos (IEMS)</h4>
                  </div>
                  <div className={s.pillarBigScore}>
                    <span className={s.scoreBig} style={{ color: "var(--primary)" }}>
                      <GsapCounter value={metrics.avgIems} decimals={1} />
                    </span>
                    <div>
                      <span className="badge" style={{ background: "var(--primary)", color: "#04121a" }}>
                        Tingkat {metrics.iemsCategory}
                      </span>
                      <p className="xs faint" style={{ marginTop: 2 }}>
                        Komposit (IKK + IKP + SK + SM) / 4
                      </p>
                    </div>
                  </div>
                  <div className={s.subScoreRow}>
                    <div className={s.subScore}>
                      <span className="xs faint">IKP (Percaya)</span>
                      <strong>{metrics.avgIkp.toFixed(1)}</strong>
                    </div>
                    <div className={s.subScore}>
                      <span className="xs faint">SK (Puas)</span>
                      <strong>{metrics.avgSk.toFixed(1)}</strong>
                    </div>
                    <div className={s.subScore}>
                      <span className="xs faint">SM (Manfaat)</span>
                      <strong>{metrics.avgSm.toFixed(1)}</strong>
                    </div>
                    <div className={s.subScore}>
                      <span className="xs faint">I-14 Ajak Teman</span>
                      <strong>{metrics.pctRekomendasi.toFixed(0)}%</strong>
                    </div>
                  </div>
                </motion.div>

                {/* PILAR 6: HAMBATAN & HARAPAN */}
                <motion.div
                  className={s.pillarCard}
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                >
                  <div className={s.pillarHead}>
                    <span className="badge warn">Pilar 6 · Evaluasi & Solusi</span>
                    <h4>Hambatan Akses & Rencana Perbaikan</h4>
                  </div>
                  <div className={s.pillarMetrics}>
                    <span className="xs faint">I-15 Hambatan Terbesar (F1)</span>
                    {Object.entries(metrics.hambatanCounts)
                      .slice(0, 2)
                      .map(([h, c]) => (
                        <div key={h} className={s.metricLine}>
                          <span className="xs capitalize">{h.replace(/_/g, " ")}</span>
                          <span className="xs font-mono">{c} warga</span>
                        </div>
                      ))}
                    <div style={{ height: 6 }} />
                    <span className="xs faint">I-16 Harapan Perbaikan Prioritas (F2)</span>
                    {Object.entries(metrics.harapanCounts)
                      .slice(0, 2)
                      .map(([hr, c]) => (
                        <div key={hr} className={s.metricLine}>
                          <span className="xs capitalize">{hr.replace(/_/g, " ")}</span>
                          <span className="xs font-mono">{c} suara</span>
                        </div>
                      ))}
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* 2. RESUME WILAYAH / KECAMATAN */}
            {activePage === "resume_wilayah" && (
              <motion.div
                key="page-wilayah"
                className={s.tablePaneCard}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className={s.paneHeadRow}>
                  <div>
                    <span className="badge">Pemetaan Geografis</span>
                    <h3>Sebaran Responden & Capaian Skor IEMS per Kecamatan</h3>
                  </div>
                  <span className="small muted">
                    Total: {metrics.total} responden di {wilayahBreakdown.filter((w) => w.count > 0).length} wilayah
                  </span>
                </div>

                <div className={s.tableContainer}>
                  <table className={s.dataTable}>
                    <thead>
                      <tr>
                        <th>Wilayah / Kecamatan</th>
                        <th>Status Daerah</th>
                        <th>Responden</th>
                        <th>Proporsi (%)</th>
                        <th style={{ width: "220px" }}>Distribusi Partisipasi</th>
                        <th>Rata-rata Skor IEMS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {wilayahBreakdown.map((w, idx) => (
                        <motion.tr
                          key={w.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.03 }}
                        >
                          <td>
                            <strong>{w.nama}</strong>
                          </td>
                          <td>
                            <span className={`badge ${w.dalam_hst ? "" : "warn"}`}>
                              {w.dalam_hst ? "Kabupaten HST" : "Luar HST"}
                            </span>
                          </td>
                          <td>{w.count}</td>
                          <td>{w.pctOfTotal}%</td>
                          <td>
                            <div className={s.barTrackCompact}>
                              <motion.div
                                className={s.barFillCompact}
                                initial={{ width: 0 }}
                                animate={{ width: `${w.pctOfTotal}%` }}
                                transition={{ duration: 0.6, ease: "easeOut" }}
                              />
                            </div>
                          </td>
                          <td>
                            <strong style={{ color: "var(--primary)" }}>{w.avgIems}</strong>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* 3. RINGKASAN EKSEKUTIF */}
            {activePage === "overview" && (
              <motion.div
                key="page-overview"
                className={s.screenGridTwoCol}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className={s.pillarCard}>
                  <div className={s.pillarHead}>
                    <span className="badge">Sub-Indikator Konten</span>
                    <h4>Detail Butir Kualitas Informasi (C3.1 – C3.4)</h4>
                  </div>
                  <div className={s.barsScrollCompact}>
                    {[
                      { l: "Kesesuaian Kebutuhan (C3.1)", v: metrics.c3Subscores.c3_1 },
                      { l: "Kemudahan Bahasa & Penyajian (C3.2)", v: metrics.c3Subscores.c3_2 },
                      { l: "Kecepatan Informasi & Selalu Baru (C3.3)", v: metrics.c3Subscores.c3_3 },
                      { l: "Daya Tarik Tampilan Visual (C3.4)", v: metrics.c3Subscores.c3_4 },
                    ].map((it) => (
                      <div key={it.l} className={s.barItemCompact}>
                        <div className={s.barHeader}>
                          <span className="small">{it.l}</span>
                          <strong className="small">{it.v.toFixed(1)} / 100</strong>
                        </div>
                        <div className={s.barTrackCompact} style={{ height: 10 }}>
                          <motion.div
                            className={s.barFillCompact}
                            initial={{ width: 0 }}
                            animate={{ width: `${it.v}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={s.pillarCard}>
                  <div className={s.pillarHead}>
                    <span className="badge accent">Metrik Layanan & Dampak</span>
                    <h4>Ketanggapan, Interaksi & Rekomendasi</h4>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div className={s.statBox}>
                      <span className="xs faint">Pengikut Akun (I-03)</span>
                      <strong className={s.statBoxVal}>{metrics.pctPengikut.toFixed(1)}%</strong>
                      <span className="xs muted">Follower aktif</span>
                    </div>
                    <div className={s.statBox}>
                      <span className="xs faint">Ketanggapan Aduan (I-10)</span>
                      <strong className={s.statBoxVal} style={{ color: "var(--primary)" }}>
                        {metrics.pctTanggapan.toFixed(1)}%
                      </strong>
                      <span className="xs muted">Aduan tuntas</span>
                    </div>
                    <div className={s.statBox}>
                      <span className="xs faint">Kepuasan Respon (I-11)</span>
                      <strong className={s.statBoxVal}>{metrics.avgKepuasanTanggapan.toFixed(1)}</strong>
                      <span className="xs muted">Skala 0–100</span>
                    </div>
                    <div className={s.statBox}>
                      <span className="xs faint">Rekomendasi (I-14)</span>
                      <strong className={s.statBoxVal}>{metrics.pctRekomendasi.toFixed(1)}%</strong>
                      <span className="xs muted">Ajak warga lain</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 4. PLATFORM & SUMBER INFORMASI */}
            {activePage === "platform" && (
              <motion.div
                key="page-platform"
                className={s.screenGridTwoCol}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className={s.pillarCard}>
                  <div className={s.pillarHead}>
                    <span className="badge">Saluran Media Sosial (B1)</span>
                    <h4>Platform yang Digunakan Responden 1 Bulan Terakhir</h4>
                  </div>
                  <div className={s.barsScrollCompact}>
                    {Object.entries(metrics.platformCounts).map(([p, cnt]) => {
                      const pct = metrics.total > 0 ? (cnt / metrics.total) * 100 : 0;
                      return (
                        <div key={p} className={s.barItemCompact}>
                          <div className={s.barHeader}>
                            <span className="small capitalize">{p}</span>
                            <span className="small font-mono">
                              {cnt} ({pct.toFixed(1)}%)
                            </span>
                          </div>
                          <div className={s.barTrackCompact} style={{ height: 9 }}>
                            <motion.div
                              className={s.barFillCompact}
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.7 }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className={s.pillarCard}>
                  <div className={s.pillarHead}>
                    <span className="badge accent">Kepercayaan Sumber (B4)</span>
                    <h4>Sumber Informasi Pemerintah Paling Dipercaya</h4>
                  </div>
                  <div className={s.barsScrollCompact}>
                    {Object.entries(metrics.sumberPercayaCounts).map(([src, cnt]) => {
                      const pct = metrics.total > 0 ? (cnt / metrics.total) * 100 : 0;
                      return (
                        <div key={src} className={s.barItemCompact}>
                          <div className={s.barHeader}>
                            <span className="small capitalize">{src.replace(/_/g, " ")}</span>
                            <span className="small font-mono">
                              {cnt} ({pct.toFixed(1)}%)
                            </span>
                          </div>
                          <div className={s.barTrackCompact} style={{ height: 9 }}>
                            <motion.div
                              className={s.barFillCompact}
                              style={{ background: "var(--accent)" }}
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.7 }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {/* 5. KUALITAS & RELEVANSI KONTEN */}
            {activePage === "content" && (
              <motion.div
                key="page-content"
                className={s.screenGridTwoCol}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className={s.pillarCard}>
                  <div className={s.pillarHead}>
                    <span className="badge">Kebutuhan Warga (C2)</span>
                    <h4>Jenis Informasi Pemkab yang Paling Dibutuhkan</h4>
                  </div>
                  <div className={s.barsScrollCompact}>
                    {Object.entries(metrics.infoDibutuhkanCounts).map(([inf, cnt]) => {
                      const pct = metrics.klaster12 > 0 ? (cnt / metrics.klaster12) * 100 : 0;
                      return (
                        <div key={inf} className={s.barItemCompact}>
                          <div className={s.barHeader}>
                            <span className="small capitalize">{inf.replace(/_/g, " ")}</span>
                            <span className="small font-mono">{cnt} pemilih</span>
                          </div>
                          <div className={s.barTrackCompact}>
                            <motion.div
                              className={s.barFillCompact}
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.7 }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className={s.pillarCard}>
                  <div className={s.pillarHead}>
                    <span className="badge accent">Intensitas Akses (C1)</span>
                    <h4>Frekuensi Responden Melihat Konten Dinas</h4>
                  </div>
                  <div className={s.statBox} style={{ margin: "10px 0" }}>
                    <span className="xs faint">I-06 Pengakses Rutin (Harian / Mingguan)</span>
                    <strong className={s.statBoxVal}>{metrics.pctRutin.toFixed(1)}%</strong>
                    <span className="xs muted">
                      {metrics.rutinUsers} dari {metrics.klaster12} responden terpapar
                    </span>
                  </div>
                  <div className={s.metricHighlight}>
                    <div>
                      <strong>Skor Komposit IKK</strong>
                      <p className="xs faint">Kualitas dan relevansi materi</p>
                    </div>
                    <strong style={{ fontSize: "1.4rem", color: "var(--primary)" }}>
                      {metrics.avgIkk.toFixed(1)} / 100
                    </strong>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 6. INTERAKSI & KETANGGAPAN */}
            {activePage === "interaction" && (
              <motion.div
                key="page-interaction"
                className={s.screenGridTwoCol}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className={s.pillarCard}>
                  <div className={s.pillarHead}>
                    <span className="badge">Layanan Aduan (D2, D3, D4)</span>
                    <h4>Status Penanganan & Kepuasan Aduan Warga</h4>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, margin: "10px 0" }}>
                    <div className={s.statBox}>
                      <span className="xs faint">Pernah Aduan (D2)</span>
                      <strong className={s.statBoxVal}>{metrics.pernahAduan}</strong>
                    </div>
                    <div className={s.statBox}>
                      <span className="xs faint">Ditanggapi Tuntas</span>
                      <strong className={s.statBoxVal} style={{ color: "var(--primary)" }}>
                        {metrics.tuntasAduan}
                      </strong>
                    </div>
                  </div>
                  <div className={s.metricHighlight}>
                    <div>
                      <strong>Tingkat Tanggapan (I-10)</strong>
                      <p className="xs faint">Persentase aduan tertangani</p>
                    </div>
                    <strong style={{ fontSize: "1.4rem", color: "var(--primary)" }}>
                      {metrics.pctTanggapan.toFixed(1)}%
                    </strong>
                  </div>
                  <div className={s.metricHighlight}>
                    <div>
                      <strong>Kepuasan Tanggapan (I-11)</strong>
                      <p className="xs faint">Skor kecepatan & kejelasan</p>
                    </div>
                    <strong style={{ fontSize: "1.4rem", color: "var(--accent)" }}>
                      {metrics.avgKepuasanTanggapan.toFixed(1)}/100
                    </strong>
                  </div>
                </div>

                <div className={s.pillarCard}>
                  <div className={s.pillarHead}>
                    <span className="badge warn">Kendala Responden (F1)</span>
                    <h4>Hambatan Terbesar Memperoleh Informasi</h4>
                  </div>
                  <div className={s.barsScrollCompact}>
                    {Object.entries(metrics.hambatanCounts).map(([h, cnt]) => {
                      const pct = metrics.total > 0 ? (cnt / metrics.total) * 100 : 0;
                      return (
                        <div key={h} className={s.barItemCompact}>
                          <div className={s.barHeader}>
                            <span className="small capitalize">{h.replace(/_/g, " ")}</span>
                            <span className="small font-mono">{cnt} warga</span>
                          </div>
                          <div className={s.barTrackCompact}>
                            <motion.div
                              className={s.barFillCompact}
                              style={{ background: "var(--warn)" }}
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.6 }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {/* 7. 16 INDIKATOR KAK */}
            {activePage === "indicators" && (
              <motion.div
                key="page-indicators"
                className={s.tablePaneCard}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className={s.paneHeadRow}>
                  <div>
                    <span className="badge accent">Matriks KAK Tabel 10</span>
                    <h3>Matriks 16 Indikator Resmi Survei Media Sosial Pemkab HST 2026</h3>
                  </div>
                  <div className={s.pagingControls}>
                    <span className="xs muted">
                      Halaman {indPage} dari {Math.ceil(indicatorRows.length / IND_PER_PAGE)}
                    </span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={indPage === 1}
                      onClick={() => setIndPage((p) => p - 1)}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={indPage >= Math.ceil(indicatorRows.length / IND_PER_PAGE)}
                      onClick={() => setIndPage((p) => p + 1)}
                    >
                      →
                    </button>
                  </div>
                </div>

                <div className={s.tableContainer}>
                  <table className={s.dataTable}>
                    <thead>
                      <tr>
                        <th>Kode</th>
                        <th>Nama Indikator</th>
                        <th>Capaian</th>
                        <th>Target KAK</th>
                        <th>Sumber Data</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {indicatorRows
                        .slice((indPage - 1) * IND_PER_PAGE, indPage * IND_PER_PAGE)
                        .map((row) => (
                          <tr key={row.kode}>
                            <td>
                              <span className="badge">{row.kode}</span>
                            </td>
                            <td>
                              <strong>{row.nama}</strong>
                            </td>
                            <td>
                              <strong style={{ color: "var(--primary)" }}>{row.nilai}</strong>
                            </td>
                            <td className="small">{row.target}</td>
                            <td className="small muted">{row.sumber}</td>
                            <td>
                              <span
                                className={`badge ${
                                  row.status === "Memenuhi" || row.status === "Tinggi"
                                    ? ""
                                    : row.status === "Tercatat"
                                    ? "accent"
                                    : "warn"
                                }`}
                              >
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* 8. DATA MIKRO RESPONDEN */}
            {activePage === "responses" && (
              <motion.div
                key="page-responses"
                className={s.tablePaneCard}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className={s.paneHeadRow}>
                  <div>
                    <span className="badge">Tabel Respons</span>
                    <h3>Data Mikro Responden Anonim ({filtered.length} baris)</h3>
                  </div>
                  <div className={s.pagingControls}>
                    <span className="xs muted">
                      Halaman {respPage} dari {totalRespPages}
                    </span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={respPage === 1}
                      onClick={() => setRespPage((p) => p - 1)}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={respPage >= totalRespPages}
                      onClick={() => setRespPage((p) => p + 1)}
                    >
                      →
                    </button>
                  </div>
                </div>

                <div className={s.tableContainer}>
                  <table className={s.dataTable}>
                    <thead>
                      <tr>
                        <th>Waktu</th>
                        <th>Wilayah</th>
                        <th>Umur</th>
                        <th>Gender</th>
                        <th>Pekerjaan</th>
                        <th>Klaster</th>
                        <th>Skor IEMS</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedResponses.map((r) => (
                        <tr key={r.id}>
                          <td className="small muted">{new Date(r.created_at).toLocaleString("id-ID")}</td>
                          <td>
                            <strong>{kecMap[r.a1] || r.a1}</strong>
                          </td>
                          <td>{r.a2}</td>
                          <td>{r.a3}</td>
                          <td className="capitalize">{r.a4}</td>
                          <td>
                            <span className={`badge ${r.klaster === 1 ? "" : r.klaster === 2 ? "accent" : "warn"}`}>
                              Klaster {r.klaster}
                            </span>
                          </td>
                          <td>
                            <strong style={{ color: "var(--primary)" }}>
                              {r.skor_iems !== null && r.skor_iems !== undefined ? `${r.skor_iems}` : "—"}
                            </strong>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              style={{ color: "var(--danger)", padding: "3px 8px" }}
                              disabled={deletingId === r.id}
                              onClick={() => handleDeleteResp(r.id)}
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                      {pagedResponses.length === 0 && (
                        <tr>
                          <td colSpan={8} style={{ textAlign: "center", padding: "2rem" }}>
                            Belum ada respons yang sesuai filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* 9. DAFTAR AKUN RESMI (LAMPIRAN 5) */}
            {activePage === "accounts" && (
              <motion.div
                key="page-accounts"
                className={s.tablePaneCard}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className={s.paneHeadRow}>
                  <div>
                    <span className="badge accent">Lampiran 5 KAK</span>
                    <h3>Daftar Akun Media Sosial Resmi ({filteredAccounts.length} Akun)</h3>
                    <p className="xs faint">Tersusun rapi dan difilter berdasarkan platform media sosial</p>
                  </div>
                  <div className="row gap-2">
                    <input
                      className="input"
                      type="search"
                      placeholder="Cari dinas, handle, atau platform…"
                      value={accSearch}
                      onChange={(e) => {
                        setAccSearch(e.target.value);
                        setAccPage(1);
                      }}
                      style={{ maxWidth: "220px", fontSize: "0.85rem", padding: "6px 12px" }}
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setShowAddAccModal(true)}
                      style={{ whiteSpace: "nowrap" }}
                    >
                      ➕ Input Akun Baru
                    </button>
                  </div>
                </div>

                {/* Filter Tabs Berdasarkan Platform */}
                <div className={s.platformTabsRow}>
                  {[
                    { id: "all", label: "Semua Platform", icon: "🌐", count: accPlatformCounts.all },
                    { id: "Instagram", label: "Instagram", icon: "📸", count: accPlatformCounts.Instagram },
                    { id: "TikTok", label: "TikTok", icon: "🎵", count: accPlatformCounts.TikTok },
                    { id: "Facebook", label: "Facebook", icon: "👥", count: accPlatformCounts.Facebook },
                    { id: "YouTube", label: "YouTube", icon: "▶️", count: accPlatformCounts.YouTube },
                  ].map((tab) => {
                    const isActive = accPlatformFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        className={`${s.platformTabBtn} ${isActive ? s.platformTabBtnActive : ""}`}
                        onClick={() => {
                          setAccPlatformFilter(tab.id);
                          setAccPage(1);
                        }}
                        style={{ position: "relative" }}
                      >
                        <span style={{ position: "relative", zIndex: 2 }}>
                          {tab.icon} {tab.label} ({tab.count || 0})
                        </span>
                        {isActive && (
                          <motion.div
                            layoutId="activeDashPlatformTab"
                            style={{
                              position: "absolute",
                              inset: 0,
                              borderRadius: 999,
                              background: "hsla(168, 76%, 48%, 0.18)",
                              border: "1px solid var(--primary)",
                              boxShadow: "0 0 12px hsla(168, 76%, 48%, 0.25)",
                              zIndex: 1,
                            }}
                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className={s.tableContainer}>
                  <table className={s.dataTable}>
                    <thead>
                      <tr>
                        <th>No</th>
                        <th>Perangkat Daerah / Instansi</th>
                        <th>Platform</th>
                        <th>Nama Akun / Handle</th>
                        <th>Tautan Resmi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedAccounts.map((a, idx) => (
                        <tr key={a.id || idx}>
                          <td>{(accPage - 1) * ACC_PER_PAGE + idx + 1}</td>
                          <td>
                            <strong>{a.instansi}</strong>
                          </td>
                          <td>
                            <span className={`badge ${getPlatformBadgeClass(a.platform)}`}>
                              {a.platform}
                            </span>
                          </td>
                          <td>
                            <strong style={{ color: "var(--primary)" }}>{a.username}</strong>
                          </td>
                          <td>
                            {a.url && a.url !== "#" ? (
                              <a
                                href={a.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-ghost btn-xs"
                                style={{ whiteSpace: "nowrap" }}
                              >
                                Buka Profil ↗
                              </a>
                            ) : (
                              <span className="xs muted">-</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {pagedAccounts.length === 0 && (
                        <tr>
                          <td colSpan={5} style={{ textAlign: "center", padding: "2.5rem" }}>
                            Tidak ada akun resmi yang sesuai dengan filter platform atau pencarian.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className={s.paneHeadRow} style={{ marginTop: "auto" }}>
                  <span className="xs muted">
                    Halaman {accPage} dari {totalAccPages} ({filteredAccounts.length} akun total)
                  </span>
                  <div className={s.pagingControls}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={accPage === 1}
                      onClick={() => setAccPage((p) => p - 1)}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={accPage >= totalAccPages}
                      onClick={() => setAccPage((p) => p + 1)}
                    >
                      →
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Modal Input Akun Resmi Baru */}
      {showAddAccModal && (
        <div className={s.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="modal-add-title">
          <div className={s.modalCard}>
            <div className={s.modalHead}>
              <h3 id="modal-add-title" style={{ fontSize: "1.1rem" }}>Input Akun Media Sosial Resmi Baru</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setShowAddAccModal(false)}
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleAddAccount}>
              <div className={s.modalBody}>
                <div>
                  <label className="label" style={{ marginBottom: "4px" }}>Platform Media Sosial *</label>
                  <select
                    className="select"
                    value={newAccForm.platform}
                    onChange={(e) => setNewAccForm({ ...newAccForm, platform: e.target.value })}
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="TikTok">TikTok</option>
                    <option value="Facebook">Facebook</option>
                    <option value="YouTube">YouTube</option>
                    <option value="X">X (Twitter)</option>
                    <option value="WhatsApp">Saluran WhatsApp</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="label" style={{ marginBottom: "4px" }}>Nama Perangkat Daerah / Instansi *</label>
                  <input
                    className="input"
                    placeholder="Contoh: Dinas Kesehatan"
                    value={newAccForm.instansi}
                    onChange={(e) => setNewAccForm({ ...newAccForm, instansi: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label" style={{ marginBottom: "4px" }}>Nama Akun / Handle / Username *</label>
                  <input
                    className="input"
                    placeholder="Contoh: @dinkes_hst atau Dinkes Hst"
                    value={newAccForm.username}
                    onChange={(e) => setNewAccForm({ ...newAccForm, username: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="label" style={{ marginBottom: "4px" }}>Tautan / URL Akun Resmi</label>
                  <input
                    className="input"
                    type="url"
                    placeholder="https://www.instagram.com/dinkes_hst"
                    value={newAccForm.url}
                    onChange={(e) => setNewAccForm({ ...newAccForm, url: e.target.value })}
                  />
                </div>
              </div>
              <div className={s.modalFoot}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setShowAddAccModal(false)}
                >
                  Batal
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Simpan Akun
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
