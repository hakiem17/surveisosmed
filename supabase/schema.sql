-- =====================================================================
-- Survei Efektivitas Pemanfaatan Media Sosial Pemkab Hulu Sungai Tengah 2026
-- Skema Database Supabase PostgreSQL (DDL, Indeks, Views Analitik, RLS, & RPC)
-- Sumber: KAK dan Instrumen Survei Medsos Pemkab HST 2026 (Diskominfo SP)
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. TABEL PENGATURAN SURVEI (Survey Settings)
-- ---------------------------------------------------------------------
create table if not exists public.survey_settings (
  id          serial primary key,
  key         text not null unique,
  value       text not null,
  description text,
  updated_at  timestamptz not null default now()
);

insert into public.survey_settings (key, value, description) values
  ('periode', '2026', 'Tahun periode survei'),
  ('status', 'open', 'Status pembukaan survei: open | closed | preview'),
  ('judul', 'Survei Efektivitas Pemanfaatan Media Sosial sebagai Sarana Komunikasi Publik Pemkab HST 2026', 'Judul resmi survei')
on conflict (key) do update set value = excluded.value, updated_at = now();

-- ---------------------------------------------------------------------
-- 2. TABEL ADMIN DASHBOARD (Auth Mapping)
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  nama       text,
  role       text not null default 'analyst' check (role in ('superadmin','analyst','viewer')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- 3. TABEL RESPONSES (Jawaban Responden Anonim)
-- ---------------------------------------------------------------------
create table if not exists public.responses (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  periode       smallint not null default 2026,
  device_id     text not null,
  consent       boolean not null default true,
  duration_sec  integer check (duration_sec is null or duration_sec >= 0),
  flag_fast     boolean not null default false,

  -- SEKSI A: Identitas Responden
  a1            text, -- kecamatan domisili atau 'luar_hst'
  a1_dalam_hst  boolean,
  a2            text, -- kelompok umur: 'u17','17_25','26_35','36_45','46_55','55_plus'
  a2_nikah      text check (a2_nikah is null or a2_nikah in ('sudah','belum')),
  a3            text check (a3 is null or a3 in ('L','P')),
  a4            text check (a4 is null or a4 in ('pelajar','asn','swasta','wiraswasta','petani','irt','tidak_bekerja','lainnya')),
  a4_lain       text,

  -- SEKSI B: Penggunaan Media Sosial & Keterpaparan Akun Resmi
  b1            text[], -- array platform yang digunakan
  b1_lain       text,
  b2            text check (b2 is null or b2 in ('mengikuti','melihat','belum_pernah')),
  b3            text, -- platform utama untuk info Pemkab
  b4            text, -- sumber informasi paling dipercaya
  b4_lain       text,

  -- SEKSI C: Kualitas dan Relevansi Konten (Klaster 1 & 2)
  c1            text, -- frekuensi melihat konten
  c2            text[], -- jenis informasi yang dibutuhkan (maks 3)
  c2_lain       text,
  c3_1          smallint check (c3_1 is null or (c3_1 between 1 and 5)),
  c3_2          smallint check (c3_2 is null or (c3_2 between 1 and 5)),
  c3_3          smallint check (c3_3 is null or (c3_3 between 1 and 5)),
  c3_4          smallint check (c3_4 is null or (c3_4 between 1 and 5)),

  -- SEKSI D: Interaksi dan Ketanggapan (Klaster 1 & 2)
  d1            text check (d1 is null or d1 in ('sering','kadang','jarang','tidak_pernah')),
  d2            text check (d2 is null or d2 in ('pernah','tidak_pernah')),
  d3            text check (d3 is null or d3 in ('tuntas','belum_tuntas','tidak_ditanggapi')),
  d4            smallint check (d4 is null or (d4 between 1 and 5)),

  -- SEKSI E: Kepercayaan, Kepuasan, dan Manfaat (Klaster 1 & 2)
  e1            smallint check (e1 is null or (e1 between 1 and 5)),
  e2            smallint check (e2 is null or (e2 between 1 and 5)),
  e3            smallint check (e3 is null or (e3 between 1 and 5)),
  e4            text check (e4 is null or e4 in ('bersedia','ragu','tidak_bersedia')),

  -- SEKSI F: Hambatan dan Harapan (Seluruh Responden)
  f1            text[], -- hambatan (maks 3)
  f1_lain       text,
  f2            text[], -- harapan perbaikan (maks 3)
  f2_lain       text,
  f3            text, -- saran terbuka (maks 500 karakter)

  -- METRIK HASIL ANALISIS & INDEKS KOMPOSIT
  klaster       smallint check (klaster in (1, 2, 3)),
  skor_ikk      numeric(5,2), -- Indeks Kualitas Konten (0-100)
  skor_ikp      numeric(5,2), -- Indeks Kepercayaan (0-100)
  skor_sk       numeric(5,2), -- Skor Kepuasan (0-100)
  skor_sm       numeric(5,2), -- Skor Manfaat (0-100)
  skor_iems     numeric(5,2)  -- Indeks Efektivitas Media Sosial (0-100)
);

-- Indeks Performa
create index if not exists responses_periode_idx on public.responses (periode);
create index if not exists responses_klaster_idx on public.responses (klaster);
create index if not exists responses_a1_idx on public.responses (a1);
create index if not exists responses_created_idx on public.responses (created_at desc);

-- ---------------------------------------------------------------------
-- 4. VIEW ANALITIK RANGKUMAN INDIKATOR (I-01 s/d I-16)
-- ---------------------------------------------------------------------
create or replace view public.v_indicator_summary as
with valid_resp as (
  select * from public.responses where consent = true and periode = 2026
),
base as (
  select
    count(*)::numeric as total_resp,
    count(*) filter (where not ('tidak_menggunakan' = any(b1)))::numeric as user_medsos,
    count(*) filter (where klaster in (1, 2))::numeric as user_klaster_12,
    count(*) filter (where klaster = 1)::numeric as user_klaster_1,
    count(*) filter (where b4 = 'medsos_resmi')::numeric as user_percaya_medsos,
    count(*) filter (where c1 in ('harian', 'mingguan'))::numeric as user_rutin,
    avg(skor_ikk) filter (where klaster in (1, 2)) as avg_ikk,
    count(*) filter (where d1 in ('sering', 'kadang'))::numeric as user_aktif_interaksi,
    count(*) filter (where d2 = 'pernah')::numeric as user_pernah_aduan,
    count(*) filter (where d2 = 'pernah' and d3 in ('tuntas', 'belum_tuntas'))::numeric as user_ditanggapi,
    avg(((d4 - 1)::numeric / 4.0) * 100) filter (where d4 is not null) as avg_kepuasan_tanggapan,
    avg(skor_ikp) filter (where klaster in (1, 2)) as avg_ikp,
    avg(skor_iems) filter (where klaster in (1, 2)) as avg_iems,
    count(*) filter (where e4 = 'bersedia')::numeric as user_rekomendasi
  from valid_resp
)
select
  'I-01' as kode,
  'Proporsi Responden Pengguna Media Sosial' as indikator,
  concat(round(case when total_resp > 0 then (user_medsos / total_resp) * 100 else 0 end, 1), '%') as capaian
from base
union all
select
  'I-02', 'Tingkat Keterpaparan Akun Resmi',
  concat(round(case when user_medsos > 0 then (user_klaster_12 / user_medsos) * 100 else 0 end, 1), '%')
from base
union all
select
  'I-03', 'Proporsi Pengikut Akun Resmi',
  concat(round(case when user_medsos > 0 then (user_klaster_1 / user_medsos) * 100 else 0 end, 1), '%')
from base
union all
select
  'I-05', 'Media Sosial Resmi sebagai Sumber Paling Dipercaya',
  concat(round(case when total_resp > 0 then (user_percaya_medsos / total_resp) * 100 else 0 end, 1), '%')
from base
union all
select
  'I-06', 'Proporsi Pengakses Rutin Konten Akun Resmi',
  concat(round(case when user_klaster_12 > 0 then (user_rutin / user_klaster_12) * 100 else 0 end, 1), '%')
from base
union all
select
  'I-08', 'Indeks Kualitas Konten (IKK)',
  concat(round(coalesce(avg_ikk, 0), 1), ' / 100')
from base
union all
select
  'I-09', 'Proporsi Responden yang Aktif Berinteraksi',
  concat(round(case when user_klaster_12 > 0 then (user_aktif_interaksi / user_klaster_12) * 100 else 0 end, 1), '%')
from base
union all
select
  'I-10', 'Tingkat Tanggapan atas Pertanyaan/Aduan',
  concat(round(case when user_pernah_aduan > 0 then (user_ditanggapi / user_pernah_aduan) * 100 else 0 end, 1), '%')
from base
union all
select
  'I-11', 'Tingkat Kepuasan atas Tanggapan',
  concat(round(coalesce(avg_kepuasan_tanggapan, 0), 1), ' / 100')
from base
union all
select
  'I-12', 'Indeks Kepercayaan (IKP)',
  concat(round(coalesce(avg_ikp, 0), 1), ' / 100')
from base
union all
select
  'I-13', 'Indeks Efektivitas Media Sosial (IEMS)',
  concat(round(coalesce(avg_iems, 0), 1), ' / 100')
from base
union all
select
  'I-14', 'Proporsi Bersedia Merekomendasikan Akun Resmi',
  concat(round(case when user_klaster_12 > 0 then (user_rekomendasi / user_klaster_12) * 100 else 0 end, 1), '%')
from base;

-- ---------------------------------------------------------------------
-- 5. RPC STATISTIK PUBLIK (Home Page Counter)
-- ---------------------------------------------------------------------
create or replace function public.public_stats(p_periode smallint default 2026)
returns json
language plpgsql stable security definer
set search_path = public
as $$
declare
  v_responden bigint;
  v_wilayah bigint;
begin
  select
    count(*),
    count(distinct a1)
  into v_responden, v_wilayah
  from public.responses
  where periode = p_periode and consent = true;

  return json_build_object(
    'responden', coalesce(v_responden, 0),
    'wilayah', coalesce(v_wilayah, 0)
  );
end;
$$;

-- ---------------------------------------------------------------------
-- 6. KEBIJAKAN KEAMANAN ROW LEVEL SECURITY (RLS)
-- ---------------------------------------------------------------------
alter table public.responses enable row level security;
alter table public.survey_settings enable row level security;
alter table public.admins enable row level security;

-- Pengaturan survei dapat dibaca oleh umum
create policy "Settings dapat dibaca publik"
  on public.survey_settings for select
  using (true);

-- Pengisian survei oleh publik (Insert Only)
create policy "Publik dapat memasukkan respons survei"
  on public.responses for insert
  with check (true);

-- Hanya admin resmi yang dapat membaca atau mengelola data respon individual
create policy "Hanya admin yang dapat membaca respons"
  on public.responses for select
  using (public.is_admin());

create policy "Hanya admin yang dapat menghapus respons"
  on public.responses for delete
  using (public.is_admin());

-- Hak akses admin
create policy "Admin dapat melihat profil admin"
  on public.admins for select
  using (public.is_admin());
