-- =============================================================================
-- SKEMA DATABASE SUPABASE: SURVEI EFEKTIVITAS MEDIA SOSIAL PEMKAB HST 2026
-- Dinas Komunikasi, Informatika, Statistik, dan Persandian Kab. Hulu Sungai Tengah
-- =============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TABEL RESPONSES (Data Kuesioner Survei)
-- Catatan: Jika ingin memperbarui tabel lama secara bersih, backup data lama lalu DROP/ALTER.
CREATE TABLE IF NOT EXISTS responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  periode INT NOT NULL DEFAULT 2026,
  device_id TEXT NOT NULL,
  consent BOOLEAN NOT NULL DEFAULT true,
  duration_sec INT,
  flag_fast BOOLEAN DEFAULT false,

  -- SEKSI A: Identitas Responden
  a1 TEXT,                       -- Kecamatan domisili (barabai, pandawan, dll / luar_hst)
  a1_dalam_hst BOOLEAN,          -- Domisili dalam Kab. HST
  a2 TEXT,                       -- Kelompok umur (u17, 17_25, 26_35, 36_45, 46_55, 55_plus)
  a2_nikah TEXT,                 -- Konfirmasi nikah jika u17 (sudah / belum)
  a3 TEXT,                       -- Jenis kelamin (L / P)
  a4 TEXT,                       -- Pekerjaan utama (pelajar, asn, swasta, wiraswasta, petani, irt, dll)
  a4_lain TEXT,

  -- SEKSI B: Penggunaan Medsos & Keterpaparan Akun Resmi
  b1 JSONB DEFAULT '[]'::jsonb,  -- Array medsos yang digunakan (facebook, instagram, tiktok, youtube, dll)
  b1_lain TEXT,
  b2 TEXT,                       -- Keadaan terhadap akun resmi (mengikuti, melihat, belum_pernah)
  b3 TEXT,                       -- Medsos paling sering melihat akun resmi
  b4 TEXT,                       -- Sumber info paling dipercaya
  b4_lain TEXT,

  -- SEKSI C: Kualitas Konten & Informasi (Klaster 1 & 2)
  c1 TEXT,                       -- Frekuensi melihat konten (harian, mingguan, bulanan, jarang, tidak_sama_sekali)
  c2 JSONB DEFAULT '[]'::jsonb,  -- Jenis info yang dibutuhkan (layanan_publik, bansos, darurat, dll)
  c2_lain TEXT,
  c3_1 INT,                      -- Skala 1-5: Akurasi & keandalan
  c3_2 INT,                      -- Skala 1-5: Kemudahan dipahami
  c3_3 INT,                      -- Skala 1-5: Kelengkapan informasi
  c3_4 INT,                      -- Skala 1-5: Kemenarikan visual

  -- SEKSI D: Interaksi & Keterlibatan Publik (Klaster 1 & 2)
  d1 TEXT,                       -- Frekuensi like/komentar/share (sering, kadang, jarang, tidak_pernah)
  d2 TEXT,                       -- Pernah menyampaikan aduan/pertanyaan (pernah / tidak_pernah)
  d3 TEXT,                       -- Ketuntasan tanggapan aduan (tuntas, belum_tuntas, tidak_ditanggapi)
  d4 INT,                        -- Kepuasan tanggapan aduan skala 1-5

  -- SEKSI E: Kepuasan, Kepercayaan, & Manfaat (Klaster 1 & 2)
  e1 INT,                        -- Kepercayaan informasi skala 1-5
  e2 INT,                        -- Kepuasan keseluruhan akun medsos skala 1-5
  e3 INT,                        -- Manfaat akun medsos skala 1-5
  e4 TEXT,                       -- Kesediaan merekomendasikan (bersedia, ragu, tidak)

  -- SEKSI F: Hambatan, Harapan, & Evaluasi Komprehensif (Seluruh Klaster)
  f1 JSONB DEFAULT '[]'::jsonb,  -- Hambatan akses informasi medsos
  f1_lain TEXT,
  f2 JSONB DEFAULT '[]'::jsonb,  -- Harapan perbaikan ke depan
  f2_lain TEXT,
  f3 TEXT,                       -- Saran & masukan terbuka

  -- Indeks & Klasifikasi Statistik
  klaster INT,                   -- 1 = Follower, 2 = Pernah melihat, 3 = Belum pernah/Non-medsos
  skor_ikk NUMERIC(5,2),         -- Indeks Kualitas Konten (0 - 100)
  skor_ikp NUMERIC(5,2),         -- Indeks Keterlibatan Publik (0 - 100)
  skor_sk NUMERIC(5,2),          -- Skor Kepuasan (0 - 100)
  skor_sm NUMERIC(5,2),          -- Skor Manfaat (0 - 100)
  skor_iems NUMERIC(5,2),        -- Indeks Efektivitas Media Sosial (0 - 100)

  CONSTRAINT uq_device_periode UNIQUE (device_id, periode)
);

-- 3. INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_responses_periode ON responses (periode);
CREATE INDEX IF NOT EXISTS idx_responses_created_at ON responses (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_responses_a1 ON responses (a1);
CREATE INDEX IF NOT EXISTS idx_responses_klaster ON responses (klaster);
CREATE INDEX IF NOT EXISTS idx_responses_b2 ON responses (b2);

-- 4. ROW LEVEL SECURITY (RLS)
ALTER TABLE responses ENABLE ROW LEVEL SECURITY;

-- Izinkan publik mengirim respons survei baru (Insert)
DROP POLICY IF EXISTS "Public can insert survey responses" ON responses;
CREATE POLICY "Public can insert survey responses"
  ON responses FOR INSERT
  WITH CHECK (true);

-- Izinkan admin terotentikasi membaca seluruh data
DROP POLICY IF EXISTS "Authenticated users can select survey responses" ON responses;
CREATE POLICY "Authenticated users can select survey responses"
  ON responses FOR SELECT
  TO authenticated
  USING (true);

-- Izinkan service role penuh
DROP POLICY IF EXISTS "Service role full access" ON responses;
CREATE POLICY "Service role full access"
  ON responses FOR ALL
  TO service_role
  USING (true);

-- 5. FUNCTION & VIEW RINGKASAN INDIKATOR (Opsional untuk Analytics)
CREATE OR REPLACE VIEW v_indicator_summary AS
SELECT
  COUNT(*) AS total_responden,
  COUNT(*) FILTER (WHERE NOT (b1 @> '["tidak_menggunakan"]'::jsonb)) AS total_pengguna_medsos,
  COUNT(*) FILTER (WHERE klaster IN (1, 2)) AS total_terpapar,
  COUNT(*) FILTER (WHERE klaster = 1) AS total_pengikut,
  ROUND(AVG(skor_ikk) FILTER (WHERE klaster IN (1, 2)), 2) AS rata_ikk,
  ROUND(AVG(skor_ikp) FILTER (WHERE klaster IN (1, 2)), 2) AS rata_ikp,
  ROUND(AVG(skor_sk) FILTER (WHERE klaster IN (1, 2)), 2) AS rata_sk,
  ROUND(AVG(skor_sm) FILTER (WHERE klaster IN (1, 2)), 2) AS rata_sm,
  ROUND(AVG(skor_iems) FILTER (WHERE klaster IN (1, 2)), 2) AS rata_iems
FROM responses
WHERE consent = true;
