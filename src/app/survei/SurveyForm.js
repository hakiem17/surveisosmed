"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import gsap from "gsap";
import {
  OPT,
  C3_ITEMS,
  SCALE_LABELS,
  F3_MAX,
  LAINNYA_MAX,
  PERIODE,
  getKlaster,
  isKlaster12,
  b3Options,
  toggleMulti,
  validateSection,
  calculateIndices,
} from "@/lib/survey";
import s from "./survei.module.css";

const DRAFT_KEY = `surveimedsos:draft:${PERIODE}`;
const DONE_KEY = `surveimedsos:done:${PERIODE}`;
const DEVICE_KEY = "surveimedsos:device";

const STEP_META = {
  PS: {
    title: "Pernyataan Persetujuan",
    sec: "Petunjuk & Persetujuan",
    note: "Survei Efektivitas Pemanfaatan Media Sosial Pemerintah Kabupaten Hulu Sungai Tengah Tahun 2026.",
  },
  A: {
    title: "Identitas Responden",
    sec: "Seksi A",
    note: "Bagian ini hanya digunakan untuk pengelompokan data statistik dan tidak untuk mengidentifikasi Anda.",
  },
  B: {
    title: "Penggunaan Media Sosial & Keterpaparan Akun Resmi",
    sec: "Seksi B",
    note: "Mengetahui kebiasaan media sosial Anda dan keterpaparan terhadap akun resmi Pemkab HST.",
  },
  C: {
    title: "Kualitas dan Relevansi Konten",
    sec: "Seksi C",
    note: "Penilaian terhadap informasi, bahasa, kecepatan, dan tampilan konten akun resmi Pemkab HST.",
  },
  D: {
    title: "Interaksi dan Ketanggapan",
    sec: "Seksi D",
    note: "Interaksi serta penanganan pertanyaan atau aduan yang Anda sampaikan ke akun resmi.",
  },
  E: {
    title: "Kepercayaan, Kepuasan, dan Manfaat",
    sec: "Seksi E",
    note: "Tingkat kepercayaan, kepuasan keseluruhan, dan kemanfaatan informasi bagi Anda.",
  },
  F: {
    title: "Hambatan dan Harapan",
    sec: "Seksi F",
    note: "Masukan penting Anda untuk perbaikan komunikasi publik Pemkab HST ke depan.",
  },
};

const newId = () =>
  (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`).replace(/-/g, "");

/* ------------------------------------------------------------------ */
/* Reusable inputs                                                     */
/* ------------------------------------------------------------------ */

function Question({ code, title, hint, error, children, id }) {
  return (
    <fieldset className={`${s.q} ${error ? s.qError : ""}`} id={id} data-error={error ? "1" : undefined}>
      <legend className={s.qHead}>
        <span className={s.qCode}>{code}</span>
        <span>
          <span className={s.qTitle}>{title}</span>
          {hint && <span className={s.qHint}>{hint}</span>}
        </span>
      </legend>
      {children}
      {error && <p className="error-text" role="alert">{error}</p>}
    </fieldset>
  );
}

function RadioCards({ name, options, value, onChange, cols = 1 }) {
  return (
    <div className={s.opts} style={{ "--cols": cols }}>
      {options.map((o) => {
        const checked = value === o.v;
        return (
          <label key={o.v} className={`${s.opt} ${checked ? s.optOn : ""}`}>
            <input
              type="radio"
              name={name}
              value={o.v}
              checked={checked}
              onChange={() => onChange(o.v)}
            />
            <span className={s.radio} aria-hidden="true" />
            <span className={s.optText}>
              {o.l}
              {o.d && <small>{o.d}</small>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

function CheckCards({ name, options, value = [], onChange, max, other, onOther, otherError }) {
  const atMax = max && value.length >= max;
  return (
    <>
      {max && (
        <p className={s.counter}>
          Dipilih <strong>{value.length}</strong> dari maksimal {max}
        </p>
      )}
      <div className={s.opts}>
        {options.map((o) => {
          const on = value.includes(o.v);
          const disabled = !on && atMax && !o.exclusive;
          return (
            <label key={o.v} className={`${s.opt} ${on ? s.optOn : ""} ${disabled ? s.optOff : ""}`}>
              <input
                type="checkbox"
                name={name}
                value={o.v}
                checked={on}
                disabled={disabled}
                onChange={() => onChange(toggleMulti(value, o.v, o.exclusive))}
              />
              <span className={s.check} aria-hidden="true" />
              <span className={s.optText}>
                {o.l}
                {o.other && " (sebutkan)"}
                {o.exclusive && <small>Tidak dapat dipilih bersama opsi lain</small>}
              </span>
            </label>
          );
        })}
      </div>
      {value.includes("lainnya") && (
        <div className={s.other}>
          <input
            className="input"
            placeholder="Sebutkan…"
            maxLength={LAINNYA_MAX}
            value={other ?? ""}
            onChange={(e) => onOther(e.target.value)}
            aria-label="Isian lainnya"
          />
          {otherError && <p className="error-text">{otherError}</p>}
        </div>
      )}
    </>
  );
}

function Scale({ name, value, onChange, labels }) {
  return (
    <div className={s.scaleWrap}>
      <div className={s.scale} role="radiogroup">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={`${s.scaleBtn} ${value === n ? s.scaleOn : ""}`}>
            <input
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
            />
            {n}
          </label>
        ))}
      </div>
      {labels && (
        <div className={s.scaleLabels}>
          <span>{labels.min}</span>
          <span>{labels.max}</span>
        </div>
      )}
    </div>
  );
}

function MatrixRow({ label, children, error }) {
  return (
    <div className={`${s.mRow} ${error ? s.mRowErr : ""}`} data-error={error ? "1" : undefined}>
      <p className={s.mLabel}>{label}</p>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modal Daftar Akun Resmi (Lampiran 5)                               */
/* ------------------------------------------------------------------ */

function GsapModalCounter({ value }) {
  const elRef = useRef(null);
  const prevVal = useRef(0);

  useEffect(() => {
    if (!elRef.current) return;
    const target = Number(value) || 0;
    const state = { val: prevVal.current };
    const tween = gsap.to(state, {
      val: target,
      duration: 0.5,
      ease: "power2.out",
      onUpdate: () => {
        if (elRef.current) {
          elRef.current.textContent = Math.round(state.val).toString();
        }
      },
      onComplete: () => {
        prevVal.current = target;
      },
    });
    return () => tween.kill();
  }, [value]);

  return <span ref={elRef}>{value}</span>;
}

function AccountsModal({ accounts = [], onClose }) {
  const [q, setQ] = useState("");
  const [platformTab, setPlatformTab] = useState("all");
  const [copiedHandle, setCopiedHandle] = useState(null);

  const handleCopy = (handle) => {
    try {
      navigator.clipboard.writeText(handle);
      setCopiedHandle(handle);
      setTimeout(() => setCopiedHandle(null), 1800);
    } catch {}
  };

  const platformCounts = useMemo(() => {
    const counts = { all: accounts.length, Instagram: 0, TikTok: 0, Facebook: 0, YouTube: 0 };
    accounts.forEach((a) => {
      counts[a.platform] = (counts[a.platform] || 0) + 1;
    });
    return counts;
  }, [accounts]);

  const filtered = useMemo(() => {
    return accounts.filter((a) => {
      const matchPlatform = platformTab === "all" || a.platform === platformTab;
      if (!matchPlatform) return false;
      if (!q.trim()) return true;
      const term = q.toLowerCase();
      return (
        a.instansi.toLowerCase().includes(term) ||
        a.platform.toLowerCase().includes(term) ||
        (a.username && a.username.toLowerCase().includes(term))
      );
    });
  }, [accounts, q, platformTab]);

  const platformTabs = [
    { id: "all", label: "Semua", icon: "🌐", count: platformCounts.all },
    { id: "Instagram", label: "Instagram", icon: "📸", count: platformCounts.Instagram },
    { id: "TikTok", label: "TikTok", icon: "🎵", count: platformCounts.TikTok },
    { id: "Facebook", label: "Facebook", icon: "👥", count: platformCounts.Facebook },
    { id: "YouTube", label: "YouTube", icon: "▶️", count: platformCounts.YouTube },
  ];

  const getBadgeClass = (p) => {
    if (p === "Instagram") return s.badgeIg;
    if (p === "TikTok") return s.badgeTt;
    if (p === "Facebook") return s.badgeFb;
    if (p === "YouTube") return s.badgeYt;
    return "badge";
  };

  return (
    <motion.div
      className={s.modalOverlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className={s.modalContent}
        initial={{ opacity: 0, scale: 0.92, y: 22 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: "spring", stiffness: 350, damping: 28 }}
      >
        <div className={s.modalHead}>
          <div>
            <div className="row gap-2" style={{ alignItems: "center", marginBottom: "4px" }}>
              <span className="badge accent" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <span style={{ color: "var(--primary)" }}>✓</span> Terverifikasi Resmi
              </span>
              <span className="xs muted">
                <GsapModalCounter value={filtered.length} /> Akun Ditampilkan
              </span>
            </div>
            <h3 id="modal-title">Daftar Akun Media Sosial Resmi Pemkab HST & OPD</h3>
            <p className="xs faint">Lampiran 5 KAK — {accounts.length} Akun Terdaftar Resmi menurut Platform</p>
          </div>
          <motion.button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Tutup"
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
          >
            ✕
          </motion.button>
        </div>
        <div className={s.modalBody}>
          <div className={s.modalTabs}>
            {platformTabs.map((tab) => {
              const isActive = platformTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`${s.modalTabBtn} ${isActive ? s.modalTabBtnActive : ""}`}
                  onClick={() => setPlatformTab(tab.id)}
                  style={{ position: "relative" }}
                >
                  <span style={{ position: "relative", zIndex: 2 }}>
                    {tab.icon} {tab.label} ({tab.count || 0})
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="activeModalPlatformPill"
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

          <input
            className="input"
            type="search"
            placeholder="Cari dinas, nama akun (@handle), atau kata kunci…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />

          <div className={s.accountList}>
            <AnimatePresence mode="popLayout">
              {filtered.map((item, idx) => (
                <motion.div
                  key={item.id || idx}
                  className={s.accountCard}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.18, delay: Math.min(idx * 0.015, 0.2) }}
                  whileHover={{ scale: 1.01, y: -2 }}
                >
                  <div className={s.accountMeta}>
                    <strong>{item.instansi}</strong>
                    <div className="row gap-2" style={{ alignItems: "center", marginTop: "4px" }}>
                      <span className={`badge ${getBadgeClass(item.platform)}`}>
                        {item.platform}
                      </span>
                      <div className="row gap-1" style={{ alignItems: "center" }}>
                        <span className="xs muted">Handle:</span>
                        <button
                          type="button"
                          className={s.copyHandleBtn}
                          onClick={() => handleCopy(item.username)}
                          title="Klik untuk menyalin username / handle"
                        >
                          <strong style={{ color: "var(--text)", fontSize: "0.85rem" }}>{item.username}</strong>
                          <span className={s.copyIcon}>
                            {copiedHandle === item.username ? "✓ Tersalin!" : "📋 Salin"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                  {item.url && item.url !== "#" && (
                    <motion.a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-xs"
                      style={{ flexShrink: 0, whiteSpace: "nowrap" }}
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Buka Profil ↗
                    </motion.a>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {filtered.length === 0 && (
              <p className="muted small" style={{ textAlign: "center", padding: "2.5rem" }}>
                Tidak ada akun resmi yang sesuai dengan filter platform atau kata kunci pencarian.
              </p>
            )}
          </div>
        </div>
        <div className={s.modalFoot}>
          <motion.button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onClose}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
          >
            Selesai Meninjau
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Komponen Formulir Utama                                             */
/* ------------------------------------------------------------------ */

export default function SurveyForm({ kecamatanList = [], officialAccounts = [] }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [isRejected, setIsRejected] = useState(false);
  const [isOutOfTarget, setIsOutOfTarget] = useState(false);
  const [showAccounts, setShowAccounts] = useState(false);
  const startTimeRef = useRef(null);
  const formRef = useRef(null);

  // Dynamic step list based on skip logic (Klaster 1&2 vs Klaster 3)
  const steps = useMemo(() => {
    if (isKlaster12(answers)) {
      return ["PS", "A", "B", "C", "D", "E", "F"];
    }
    return ["PS", "A", "B", "F"];
  }, [answers]);

  const currentStep = steps[stepIndex] || "PS";

  // Load draft from localStorage on initial mount only
  useEffect(() => {
    if (!startTimeRef.current) {
      startTimeRef.current = Date.now();
    }
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      if (localStorage.getItem(DONE_KEY)) {
        setIsDone(true);
        return;
      }
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.answers) {
          const opts = b3Options(parsed.answers.b1, parsed.answers.b1_lain);
          if (opts.length === 1 && parsed.answers.b2 && parsed.answers.b2 !== "belum_pernah") {
            parsed.answers.b3 = opts[0].v;
          }
          setAnswers(parsed.answers);
        }
        if (typeof parsed.stepIndex === "number") {
          setStepIndex(parsed.stepIndex);
        }
      }
    } catch {}
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Save draft
  useEffect(() => {
    if (isDone || isRejected || isOutOfTarget) return;
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ answers, stepIndex, updated: Date.now() })
      );
    } catch {}
  }, [answers, stepIndex, isDone, isRejected, isOutOfTarget]);

  // Otomatis scroll ke paling atas setiap perpindahan langkah (stepIndex)
  useEffect(() => {
    const scrollToTop = () => {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        if (formRef.current) {
          formRef.current.scrollIntoView({ behavior: "instant", block: "start" });
        }
      } catch {
        window.scrollTo(0, 0);
      }
    };

    scrollToTop();
    const timer = setTimeout(scrollToTop, 20);
    const frameId = requestAnimationFrame(scrollToTop);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frameId);
    };
  }, [stepIndex]);

  const setAnswer = (field, val) => {
    setAnswers((prev) => {
      const next = { ...prev, [field]: val };

      // Auto-sinkronisasi B3 secara sinkron tanpa re-render loop
      if (field === "b1") {
        const opts = b3Options(val, next.b1_lain);
        if (opts.length === 1 && next.b2 && next.b2 !== "belum_pernah") {
          next.b3 = opts[0].v;
        } else if (opts.length > 1 && next.b3 && !opts.some((o) => o.v === next.b3)) {
          next.b3 = null;
        } else if (opts.length === 0 || (Array.isArray(val) && val.includes("tidak_menggunakan"))) {
          next.b3 = null;
        }
      }

      if (field === "b2") {
        if (val === "belum_pernah") {
          next.b3 = null;
        } else {
          const opts = b3Options(next.b1, next.b1_lain);
          if (opts.length === 1) {
            next.b3 = opts[0].v;
          }
        }
      }

      return next;
    });

    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      if (field === "b1") delete next.b3;
      return next;
    });
  };

  const handleNext = () => {
    // Check PS consent
    if (currentStep === "PS") {
      if (answers.ps === "tidak") {
        setIsRejected(true);
        window.scrollTo(0, 0);
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {}
        return;
      }
    }

    // Check age population constraint
    if (currentStep === "A") {
      if (answers.a2 === "u17" && answers.a2_nikah === "belum") {
        setIsOutOfTarget(true);
        window.scrollTo(0, 0);
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {}
        return;
      }
    }

    const { ok, errors: valErrors } = validateSection(currentStep, answers);
    if (!ok) {
      setErrors(valErrors);
      const firstErrKey = Object.keys(valErrors)[0];
      const el = document.getElementById(`q-${firstErrKey}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setErrors({});
    if (stepIndex < steps.length - 1) {
      setStepIndex((idx) => idx + 1);
      window.scrollTo(0, 0);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setStepIndex((idx) => idx - 1);
      window.scrollTo(0, 0);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const duration = Math.round((Date.now() - startTimeRef.current) / 1000);
    const indices = calculateIndices(answers);
    let deviceId = "anonymous";
    try {
      deviceId = localStorage.getItem(DEVICE_KEY) || newId();
      localStorage.setItem(DEVICE_KEY, deviceId);
    } catch {}

    const payload = {
      ...answers,
      ...indices,
      periode: PERIODE,
      duration_sec: duration,
      device_id: deviceId,
    };

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        alert(data.error || "Gagal mengirim survei. Silakan coba lagi.");
        setSubmitting(false);
        return;
      }

      setIsDone(true);
      try {
        localStorage.removeItem(DRAFT_KEY);
        localStorage.setItem(DONE_KEY, "true");
      } catch {}
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      alert("Terjadi kesalahan jaringan saat mengirim data. Silakan coba lagi.");
      setSubmitting(false);
    }
  };

  // State: Penolakan (PS = Tidak bersedia)
  if (isRejected) {
    return (
      <div className={`card ${s.doneCard} fade-up`}>
        <div className={s.doneIcon} style={{ background: "rgba(239, 68, 68, 0.15)", color: "var(--danger)" }}>
          ✕
        </div>
        <h2>Terima Kasih</h2>
        <p className="muted">
          Anda memilih untuk tidak berpartisipasi dalam survei ini. Keputusan Anda kami hormati sepenuhnya.
        </p>
        <div className="row gap-2" style={{ justifyContent: "center", marginTop: "1.5rem" }}>
          <Link href="/" className="btn btn-ghost btn-sm">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  // State: Di luar populasi sasaran (< 17 tahun & belum menikah)
  if (isOutOfTarget) {
    return (
      <div className={`card ${s.doneCard} fade-up`}>
        <div className={s.doneIcon} style={{ background: "rgba(245, 158, 11, 0.15)", color: "var(--warn)" }}>
          ℹ
        </div>
        <h2>Terima Kasih atas Antusiasme Anda</h2>
        <p className="muted">
          Sesuai ketentuan Kerangka Acuan Kerja (KAK) statistik sektoral, populasi sasaran survei ini adalah penduduk berusia minimal 17 tahun atau yang sudah/pernah menikah.
        </p>
        <div className="row gap-2" style={{ justifyContent: "center", marginTop: "1.5rem" }}>
          <Link href="/" className="btn btn-ghost btn-sm">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  // State: Selesai Pengisian
  if (isDone) {
    return (
      <div className={`card ${s.doneCard} fade-up`}>
        <div className={s.doneIcon}>✓</div>
        <h2>Terima Kasih atas Partisipasi Anda!</h2>
        <p className="muted">
          Jawaban Anda telah berhasil kami catat secara anonim. Kontribusi Anda sangat berharga bagi Diskominfo SP Kabupaten Hulu Sungai Tengah dalam meningkatkan kualitas komunikasi publik dan pelayanan informasi pemerintahan daerah.
        </p>
        <div className="row gap-2" style={{ justifyContent: "center", marginTop: "1.5rem" }}>
          <Link href="/" className="btn btn-primary btn-sm">
            Kembali ke Beranda
          </Link>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              try {
                localStorage.removeItem(DONE_KEY);
                localStorage.removeItem(DRAFT_KEY);
              } catch {}
              setIsDone(false);
              setStepIndex(0);
              setAnswers({});
              startTimeRef.current = Date.now();
            }}
          >
            Isi Survei Baru
          </button>
        </div>
      </div>
    );
  }

  const meta = STEP_META[currentStep] || {};
  const progressPct = Math.round(((stepIndex + 1) / steps.length) * 100);

  return (
    <div className={s.wrap} ref={formRef}>
      {/* Progress & Header */}
      <div className={s.progressWrap}>
        <div className={s.progressMeta}>
          <span className="badge accent">{meta.sec}</span>
          <span className="xs muted">
            Langkah {stepIndex + 1} dari {steps.length} ({progressPct}%)
          </span>
        </div>
        <div className={s.progressBar} role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
          <div className={s.progressFill} style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className={s.formHead}>
        <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <h2 className={s.stepTitle}>{meta.title}</h2>
            {meta.note && <p className={s.stepNote}>{meta.note}</p>}
          </div>
          <motion.button
            type="button"
            className={s.checkAccountsBtn}
            onClick={() => setShowAccounts(true)}
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
          >
            <span className={s.checkAccountsPulse} />
            <span className={s.checkAccountsIcon}>🏛️</span>
            <div className={s.checkAccountsText}>
              <strong className={s.checkAccountsTitle}>Cek Akun Resmi Pemkab</strong>
              <small className={s.checkAccountsDesc}>90 Akun Terverifikasi per Platform</small>
            </div>
            <span className={s.checkAccountsArrow}>→</span>
          </motion.button>
        </div>
      </div>

      {/* STEP CONTENT */}
      <div className={s.stepBody}>
        {/* ============================================================== */}
        {/* STEP PS: Persetujuan                                           */}
        {/* ============================================================== */}
        {currentStep === "PS" && (
          <div className={s.stepSec}>
            <div className={`card ${s.noticeCard}`}>
              <h4>Petunjuk Umum & Kerahasiaan</h4>
              <p className="small">
                Selamat datang. Diskominfo SP Kabupaten Hulu Sungai Tengah menyelenggarakan survei ini untuk mengetahui pendapat masyarakat tentang media sosial resmi Pemkab HST dan Perangkat Daerah (misalnya Facebook, Instagram, TikTok, YouTube, dan Saluran WhatsApp) sebagai sarana komunikasi publik.
              </p>
              <ul className="small muted" style={{ paddingLeft: "1.2rem", marginTop: "0.5rem" }}>
                <li>Pengisian membutuhkan waktu sekitar 5–7 menit.</li>
                <li>Tidak ada jawaban benar atau salah, jawablah sesuai pengalaman dan pendapat Anda.</li>
                <li>Anda tetap dapat mengisi meskipun tidak menggunakan media sosial atau belum pernah melihat akun resmi Pemkab HST.</li>
                <li>Survei terbuka bagi masyarakat yang berdomisili di dalam Kab. HST maupun di luar daerah.</li>
                <li>
                  <strong>Kerahasiaan Dijamin:</strong> Survei ini tidak menanyakan nama, NIK, nomor telepon, atau nama akun pribadi Anda. Data hanya digunakan untuk analisis statistik agregat sesuai UU No. 16/1997 dan UU No. 27/2022 (Pelindungan Data Pribadi).
                </li>
              </ul>
            </div>

            <Question
              id="q-ps"
              code="PS"
              title="Apakah Anda bersedia berpartisipasi dalam survei ini?"
              error={errors.ps}
            >
              <RadioCards
                name="ps"
                options={[
                  { v: "ya", l: "Ya, saya bersedia secara sukarela dan telah membaca penjelasan di atas" },
                  { v: "tidak", l: "Tidak bersedia" },
                ]}
                value={answers.ps}
                onChange={(v) => setAnswer("ps", v)}
              />
            </Question>
          </div>
        )}

        {/* ============================================================== */}
        {/* STEP A: Identitas Responden                                    */}
        {/* ============================================================== */}
        {currentStep === "A" && (
          <div className={s.stepSec}>
            <Question
              id="q-a1"
              code="A1"
              title="Tempat tinggal Anda saat ini"
              hint="Pilih kecamatan domisili Anda di Kabupaten Hulu Sungai Tengah atau di luar HST."
              error={errors.a1}
            >
              <select
                className="select"
                value={answers.a1 || ""}
                onChange={(e) => setAnswer("a1", e.target.value)}
                style={{ width: "100%", padding: "12px 14px", borderRadius: "10px" }}
              >
                <option value="">-- Pilih Wilayah / Kecamatan Tempat Tinggal --</option>
                <optgroup label="Kabupaten Hulu Sungai Tengah">
                  {OPT.A1.filter((x) => x.dalam_hst).map((opt) => (
                    <option key={opt.v} value={opt.v}>
                      {opt.l}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Luar Daerah">
                  {OPT.A1.filter((x) => !x.dalam_hst).map((opt) => (
                    <option key={opt.v} value={opt.v}>
                      {opt.l}
                    </option>
                  ))}
                </optgroup>
              </select>
            </Question>

            <Question
              id="q-a2"
              code="A2"
              title="Kelompok umur Anda"
              error={errors.a2}
            >
              <RadioCards
                name="a2"
                options={OPT.A2}
                value={answers.a2}
                onChange={(v) => {
                  setAnswer("a2", v);
                  if (v !== "u17") setAnswer("a2_nikah", null);
                }}
                cols={2}
              />
            </Question>

            {answers.a2 === "u17" && (
              <Question
                id="q-a2_nikah"
                code="A2.1"
                title="Konfirmasi: Apakah Anda sudah atau pernah menikah?"
                hint="Sesuai KAK, responden di bawah 17 tahun harus sudah/pernah menikah untuk memenuhi kriteria populasi sasaran."
                error={errors.a2_nikah}
              >
                <RadioCards
                  name="a2_nikah"
                  options={OPT.A2_NIKAH}
                  value={answers.a2_nikah}
                  onChange={(v) => setAnswer("a2_nikah", v)}
                />
              </Question>
            )}

            <Question
              id="q-a3"
              code="A3"
              title="Jenis Kelamin"
              error={errors.a3}
            >
              <RadioCards
                name="a3"
                options={OPT.A3}
                value={answers.a3}
                onChange={(v) => setAnswer("a3", v)}
                cols={2}
              />
            </Question>

            <Question
              id="q-a4"
              code="A4"
              title="Pekerjaan / kegiatan utama Anda"
              error={errors.a4}
            >
              <RadioCards
                name="a4"
                options={OPT.A4}
                value={answers.a4}
                onChange={(v) => setAnswer("a4", v)}
              />
              {answers.a4 === "lainnya" && (
                <div className={s.other} style={{ marginTop: "0.75rem" }}>
                  <input
                    className="input"
                    placeholder="Sebutkan pekerjaan / kegiatan Anda…"
                    maxLength={LAINNYA_MAX}
                    value={answers.a4_lain ?? ""}
                    onChange={(e) => setAnswer("a4_lain", e.target.value)}
                  />
                  {errors.a4_lain && <p className="error-text">{errors.a4_lain}</p>}
                </div>
              )}
            </Question>
          </div>
        )}

        {/* ============================================================== */}
        {/* STEP B: Penggunaan Medsos & Keterpaparan Akun Resmi            */}
        {/* ============================================================== */}
        {currentStep === "B" && (
          <div className={s.stepSec}>
            <Question
              id="q-b1"
              code="B1"
              title="Media sosial apa saja yang Anda gunakan dalam satu bulan terakhir?"
              hint="Bisa memilih lebih dari satu. Jika tidak menggunakan, pilih opsi terakhir."
              error={errors.b1}
            >
              <CheckCards
                name="b1"
                options={OPT.B1}
                value={answers.b1 || []}
                onChange={(v) => setAnswer("b1", v)}
                other={answers.b1_lain}
                onOther={(txt) => setAnswer("b1_lain", txt)}
                otherError={errors.b1_lain}
              />
            </Question>

            {/* B2 & B3 hanya jika menggunakan media sosial */}
            {!answers.b1?.includes("tidak_menggunakan") && (
              <>
                <Question
                  id="q-b2"
                  code="B2"
                  title="Dalam 12 bulan terakhir, bagaimana keadaan Anda terhadap akun media sosial resmi Pemkab HST atau Perangkat Daerah?"
                  hint="Akun resmi meliputi Facebook, Instagram, TikTok, YouTube, dan Saluran WhatsApp Pemkab HST serta dinas/badan/kecamatan."
                  error={errors.b2}
                >
                  <RadioCards
                    name="b2"
                    options={OPT.B2}
                    value={answers.b2}
                    onChange={(v) => setAnswer("b2", v)}
                  />
                </Question>

                {answers.b2 && answers.b2 !== "belum_pernah" && (
                  <Question
                    id="q-b3"
                    code="B3"
                    title="Melalui media sosial apa Anda paling sering melihat informasi dari akun resmi Pemkab HST?"
                    hint="Pilihan otomatis disesuaikan dengan media sosial yang Anda pilih pada pertanyaan B1."
                    error={errors.b3}
                  >
                    {(() => {
                      const opts = b3Options(answers.b1, answers.b1_lain);
                      if (opts.length === 0) {
                        return (
                          <div
                            style={{
                              padding: "1rem 1.25rem",
                              borderRadius: "12px",
                              background: "var(--surface-2)",
                              border: "1px dashed var(--border-strong)",
                              color: "var(--text-2)",
                              fontSize: "0.9rem",
                              display: "flex",
                              alignItems: "center",
                              gap: "10px",
                            }}
                          >
                            <span style={{ fontSize: "1.2rem" }}>ℹ️</span>
                            <span>
                              Silakan pilih minimal satu media sosial yang Anda gunakan pada <strong>Pertanyaan B1</strong> di atas terlebih dahulu.
                            </span>
                          </div>
                        );
                      }

                      if (opts.length === 1) {
                        return (
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            <div
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                fontSize: "0.82rem",
                                color: "var(--primary)",
                                fontWeight: "600",
                                marginBottom: "2px",
                              }}
                            >
                              <span>✓ Terisi otomatis karena hanya 1 media sosial yang Anda pilih pada B1:</span>
                            </div>
                            <RadioCards
                              name="b3"
                              options={opts}
                              value={answers.b3 || opts[0].v}
                              onChange={(v) => setAnswer("b3", v)}
                            />
                          </div>
                        );
                      }

                      return (
                        <RadioCards
                          name="b3"
                          options={opts}
                          value={answers.b3}
                          onChange={(v) => setAnswer("b3", v)}
                        />
                      );
                    })()}
                  </Question>
                )}
              </>
            )}

            <Question
              id="q-b4"
              code="B4"
              title="Dari mana sumber informasi tentang kebijakan dan layanan Pemkab HST yang paling Anda percaya?"
              hint="Pilih satu sumber informasi yang paling Anda percayai."
              error={errors.b4}
            >
              <RadioCards
                name="b4"
                options={OPT.B4}
                value={answers.b4}
                onChange={(v) => setAnswer("b4", v)}
              />
              {answers.b4 === "lainnya" && (
                <div className={s.other} style={{ marginTop: "0.75rem" }}>
                  <input
                    className="input"
                    placeholder="Sebutkan sumber informasi lainnya…"
                    maxLength={LAINNYA_MAX}
                    value={answers.b4_lain ?? ""}
                    onChange={(e) => setAnswer("b4_lain", e.target.value)}
                  />
                  {errors.b4_lain && <p className="error-text">{errors.b4_lain}</p>}
                </div>
              )}
            </Question>
          </div>
        )}

        {/* ============================================================== */}
        {/* STEP C: Kualitas dan Relevansi Konten (Klaster 1 & 2)          */}
        {/* ============================================================== */}
        {currentStep === "C" && (
          <div className={s.stepSec}>
            <Question
              id="q-c1"
              code="C1"
              title="Dalam satu bulan terakhir, seberapa sering Anda melihat konten dari akun resmi Pemkab HST atau Perangkat Daerah?"
              error={errors.c1}
            >
              <RadioCards
                name="c1"
                options={OPT.C1}
                value={answers.c1}
                onChange={(v) => setAnswer("c1", v)}
              />
            </Question>

            <Question
              id="q-c2"
              code="C2"
              title="Informasi apa yang paling Anda butuhkan dari media sosial Pemkab HST?"
              hint="Pilih maksimal 3 jenis informasi."
              error={errors.c2}
            >
              <CheckCards
                name="c2"
                options={OPT.C2}
                value={answers.c2 || []}
                onChange={(v) => setAnswer("c2", v)}
                max={3}
                other={answers.c2_lain}
                onOther={(txt) => setAnswer("c2_lain", txt)}
                otherError={errors.c2_lain}
              />
            </Question>

            <fieldset className={s.q}>
              <legend className={s.qHead}>
                <span className={s.qCode}>C3</span>
                <span>
                  <span className={s.qTitle}>
                    Seberapa setuju Anda dengan pernyataan berikut tentang konten akun resmi Pemkab HST?
                  </span>
                  <span className={s.qHint}>Beri penilaian pada skala 1 (Sangat tidak setuju) sampai 5 (Sangat setuju).</span>
                </span>
              </legend>
              <div className={s.matrixWrap}>
                {C3_ITEMS.map((item) => (
                  <MatrixRow key={item.k} label={item.t} error={errors[item.k]}>
                    <Scale
                      name={item.k}
                      value={answers[item.k]}
                      onChange={(n) => setAnswer(item.k, n)}
                      labels={SCALE_LABELS.c3}
                    />
                    {errors[item.k] && <p className="error-text">{errors[item.k]}</p>}
                  </MatrixRow>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {/* ============================================================== */}
        {/* STEP D: Interaksi dan Ketanggapan (Klaster 1 & 2)              */}
        {/* ============================================================== */}
        {currentStep === "D" && (
          <div className={s.stepSec}>
            <Question
              id="q-d1"
              code="D1"
              title="Seberapa sering Anda memberi tanda suka (like), berkomentar, atau membagikan konten akun resmi Pemkab HST?"
              error={errors.d1}
            >
              <RadioCards
                name="d1"
                options={OPT.D1}
                value={answers.d1}
                onChange={(v) => setAnswer("d1", v)}
              />
            </Question>

            <Question
              id="q-d2"
              code="D2"
              title="Dalam 12 bulan terakhir, pernahkah Anda menyampaikan pertanyaan, aduan, atau masukan melalui komentar atau pesan ke akun resmi?"
              error={errors.d2}
            >
              <RadioCards
                name="d2"
                options={OPT.D2}
                value={answers.d2}
                onChange={(v) => setAnswer("d2", v)}
                cols={2}
              />
            </Question>

            {answers.d2 === "pernah" && (
              <>
                <Question
                  id="q-d3"
                  code="D3"
                  title="Bagaimana tanggapan atas pertanyaan atau aduan terakhir yang Anda sampaikan?"
                  error={errors.d3}
                >
                  <RadioCards
                    name="d3"
                    options={OPT.D3}
                    value={answers.d3}
                    onChange={(v) => setAnswer("d3", v)}
                  />
                </Question>

                {answers.d3 && answers.d3 !== "tidak_ditanggapi" && (
                  <Question
                    id="q-d4"
                    code="D4"
                    title="Seberapa puas Anda terhadap kecepatan dan kejelasan tanggapan tersebut?"
                    hint="Beri nilai pada skala 1 (Sangat tidak puas) sampai 5 (Sangat puas)."
                    error={errors.d4}
                  >
                    <Scale
                      name="d4"
                      value={answers.d4}
                      onChange={(n) => setAnswer("d4", n)}
                      labels={SCALE_LABELS.d4}
                    />
                  </Question>
                )}
              </>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* STEP E: Kepercayaan, Kepuasan, dan Manfaat (Klaster 1 & 2)     */}
        {/* ============================================================== */}
        {currentStep === "E" && (
          <div className={s.stepSec}>
            <Question
              id="q-e1"
              code="E1"
              title="Seberapa percaya Anda terhadap kebenaran informasi yang disampaikan akun resmi Pemkab HST?"
              hint="Skala 1 (Sangat tidak percaya) sampai 5 (Sangat percaya)."
              error={errors.e1}
            >
              <Scale
                name="e1"
                value={answers.e1}
                onChange={(n) => setAnswer("e1", n)}
                labels={SCALE_LABELS.e1}
              />
            </Question>

            <Question
              id="q-e2"
              code="E2"
              title="Secara keseluruhan, seberapa puas Anda terhadap media sosial Pemkab HST sebagai sarana memperoleh informasi pemerintah?"
              hint="Skala 1 (Sangat tidak puas) sampai 5 (Sangat puas)."
              error={errors.e2}
            >
              <Scale
                name="e2"
                value={answers.e2}
                onChange={(n) => setAnswer("e2", n)}
                labels={SCALE_LABELS.e2}
              />
            </Question>

            <Question
              id="q-e3"
              code="E3"
              title="Seberapa besar akun resmi Pemkab HST membantu Anda memperoleh informasi atau mengakses layanan pemerintah?"
              hint="Skala 1 (Tidak membantu sama sekali) sampai 5 (Sangat membantu)."
              error={errors.e3}
            >
              <Scale
                name="e3"
                value={answers.e3}
                onChange={(n) => setAnswer("e3", n)}
                labels={SCALE_LABELS.e3}
              />
            </Question>

            <Question
              id="q-e4"
              code="E4"
              title="Apakah Anda bersedia mengajak keluarga atau teman untuk mengikuti akun resmi Pemkab HST?"
              error={errors.e4}
            >
              <RadioCards
                name="e4"
                options={OPT.E4}
                value={answers.e4}
                onChange={(v) => setAnswer("e4", v)}
              />
            </Question>
          </div>
        )}

        {/* ============================================================== */}
        {/* STEP F: Hambatan dan Harapan (Seluruh Responden)               */}
        {/* ============================================================== */}
        {currentStep === "F" && (
          <div className={s.stepSec}>
            <Question
              id="q-f1"
              code="F1"
              title="Apa hambatan utama Anda dalam memperoleh atau memahami informasi Pemkab HST melalui media sosial?"
              hint="Pilih maksimal 3 hambatan, atau pilih 'Tidak ada hambatan'."
              error={errors.f1}
            >
              <CheckCards
                name="f1"
                options={OPT.F1}
                value={answers.f1 || []}
                onChange={(v) => setAnswer("f1", v)}
                max={3}
                other={answers.f1_lain}
                onOther={(txt) => setAnswer("f1_lain", txt)}
                otherError={errors.f1_lain}
              />
            </Question>

            <Question
              id="q-f2"
              code="F2"
              title="Perbaikan apa yang paling Anda harapkan dari media sosial Pemkab HST?"
              hint="Pilih maksimal 3 perbaikan."
              error={errors.f2}
            >
              <CheckCards
                name="f2"
                options={OPT.F2}
                value={answers.f2 || []}
                onChange={(v) => setAnswer("f2", v)}
                max={3}
                other={answers.f2_lain}
                onOther={(txt) => setAnswer("f2_lain", txt)}
                otherError={errors.f2_lain}
              />
            </Question>

            <Question
              id="q-f3"
              code="F3"
              title="(Opsional) Saran atau masukan lain untuk Diskominfo SP Kab. HST terkait media sosial Pemkab HST"
              hint={`Maksimal ${F3_MAX} karakter.`}
              error={errors.f3}
            >
              <textarea
                className="input"
                rows={4}
                placeholder="Tuliskan aspirasi, kritik, atau saran konstruktif Anda di sini…"
                maxLength={F3_MAX}
                value={answers.f3 ?? ""}
                onChange={(e) => setAnswer("f3", e.target.value)}
                style={{ width: "100%", borderRadius: "10px", resize: "vertical" }}
              />
              <p className="xs faint" style={{ textAlign: "right", marginTop: "4px" }}>
                {(answers.f3 || "").length} / {F3_MAX} karakter
              </p>
            </Question>
          </div>
        )}
      </div>

      {/* Navigasi Formulir */}
      <div className={s.navRow}>
        {stepIndex > 0 ? (
          <button type="button" className="btn btn-ghost" onClick={handleBack} disabled={submitting}>
            ← Kembali
          </button>
        ) : <div />}

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleNext}
          disabled={submitting}
        >
          {submitting
            ? "Mengirim…"
            : stepIndex === steps.length - 1
            ? "Kirim Kuesioner ✓"
            : "Lanjutkan →"}
        </button>
      </div>

      {/* Modal Daftar Akun Resmi */}
      <AnimatePresence>
        {showAccounts && (
          <AccountsModal
            accounts={officialAccounts}
            onClose={() => setShowAccounts(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
