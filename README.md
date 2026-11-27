<div align="center">

# 🏛️ Survei Efektivitas Media Sosial — Pemkab Hulu Sungai Tengah 2026

**Aplikasi Kuesioner Digital, Analitik Statistik Sektoral & Dashboard Eksekutif Berbasis 16 Indikator KAK Resmi**  
*Dinas Komunikasi, Informatika, Statistik, dan Persandian (Diskominfo SP) Kabupaten Hulu Sungai Tengah · Provinsi Kalimantan Selatan*

[![Next.js 16](https://img.shields.io/badge/Next.js-16.4.6-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.3.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Motion](https://img.shields.io/badge/Motion-14.14-FF0055?style=for-the-badge&logo=framer&logoColor=white)](https://motion.dev/)
[![GSAP](https://img.shields.io/badge/GSAP-3.15-88CE02?style=for-the-badge&logo=greensock&logoColor=white)](https://gsap.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Database%20%26%20Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Schema%20surveisosmed-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Pemkab HST](https://img.shields.io/badge/Pemkab-Hulu%20Sungai%20Tengah-059669?style=for-the-badge)](https://hulusungaitengahkab.go.id/)

<p align="center">
  <a href="#-tentang-proyek">Tentang</a> •
  <a href="#-fitur-utama">Fitur Utama</a> •
  <a href="#-16-indikator-resmi-kak">16 Indikator KAK</a> •
  <a href="#-rumus-indeks-komposit">Rumus Indeks</a> •
  <a href="#-arsitektur--teknologi">Arsitektur</a> •
  <a href="#-instalasi--penggunaan">Panduan Instalasi</a> •
  <a href="#-konfigurasi-database-supabase">Database Supabase</a>
</p>

---

</div>

## 📌 Tentang Proyek

Aplikasi **Survei Efektivitas Pemanfaatan Media Sosial sebagai Sarana Komunikasi Publik Tahun 2026** dibangun khusus untuk Pemerintah Kabupaten Hulu Sungai Tengah (Pemkab HST) guna mengukur tingkat jangkauan, intensitas akses, kualitas konten, interaksi publik, kepuasan, serta kepercayaan masyarakat terhadap kanal media sosial resmi pemerintah daerah dan Organisasi Perangkat Daerah (OPD).

Aplikasi ini mengimplementasikan secara presisi seluruh instrumen dan ketentuan dalam **Kerangka Acuan Kerja (KAK) Resmi Survei Media Sosial 2026**:
- **Populasi Sasaran**: Warga masyarakat berusia minimal 17 tahun atau yang sudah/pernah menikah (baik yang berdomisili di 11 Kecamatan se-Kabupaten HST maupun warga HST di luar daerah).
- **Logika 3 Klaster Keterpaparan (B1 & B2)**:
  - **Klaster 1 (Pengikut / Follower)**: Mengikuti minimal satu akun media sosial resmi Pemkab HST / OPD.
  - **Klaster 2 (Pernah Melihat)**: Pernah melihat konten akun resmi, namun tidak mengikutinya.
  - **Klaster 3 (Belum Pernah / Non-Medsos)**: Belum pernah melihat konten akun resmi, termasuk masyarakat yang tidak menggunakan media sosial.
- **Skip Logic Otomatis**: Responden Klaster 3 melompati Seksi C (Konten), Seksi D (Interaksi), dan Seksi E (Kepuasan), langsung menuju Seksi F (Hambatan & Harapan).

---

## ✨ Fitur Utama

### 1. 📋 Wizard Kuesioner Digital Publik (`/survei`)
- **Struktur Alur Kuesioner Sesuai KAK**:
  - **Pernyataan Persetujuan (PS)**: *Informed consent* sukarela dan transparan.
  - **Seksi A (Identitas Responden)**: Domisili (11 Kecamatan HST & Luar HST), kelompok umur, konfirmasi pernikahan untuk usia &lt;17 tahun, jenis kelamin, dan pekerjaan.
  - **Seksi B (Penggunaan Medsos & Keterpaparan Akun Resmi)**: Multi-pilihan platform medsos aktif, status keterpaparan akun resmi (penentu klaster), platform utama, dan sumber informasi yang paling dipercaya.
  - **Seksi C (Kualitas Konten & Informasi)**: Frekuensi konsumsi konten, jenis informasi yang dibutuhkan, serta penilaian 4 dimensi kualitas konten skala Likert 1–5 (Akurasi, Kejelasan, Kelengkapan, Visual).
  - **Seksi D (Interaksi & Keterlibatan Publik)**: Frekuensi suka/komentar/bagikan, pengalaman menyampaikan aduan/pertanyaan, ketuntasan respons OPD, dan tingkat kepuasan tindak lanjut.
  - **Seksi E (Kepuasan, Kepercayaan, & Kemanfaatan)**: Penilaian kepercayaan informasi, kepuasan menyeluruh, persepsi kemanfaatan, dan kesediaan merekomendasikan akun resmi.
  - **Seksi F (Hambatan & Harapan)**: Identifikasi hambatan akses informasi, harapan perbaikan ke depan, dan masukan terbuka.
- **Auto-Save & Resume**: Draf jawaban tersimpan aman di penyimpanan lokal peramban sehingga tidak hilang jika koneksi internet terputus.
- **Pencegahan Pengisian Ganda**: Identifikasi perangkat berbasis *device fingerprint* anonim.
- **Privasi & Kerahasiaan Terjamin**: Tanpa meminta data sensitif (NIK, NIP, Nama, Nomor HP, atau Alamat Rumah).

### 2. 🏛️ Modal Cek Akun Resmi Beranimasi (*Motion & GSAP*)
- **Terstruktur Berdasarkan Platform (90 Akun Resmi - Lampiran 5 KAK)**:
  - 📸 **Instagram**: 37 akun instansi
  - 🎵 **TikTok**: 21 akun instansi
  - 👥 **Facebook**: 18 akun instansi
  - ▶️ **YouTube**: 14 akun instansi
- **Micro-Interactions**:
  - Tombol trigger dengan animasi *pulse glow* terverifikasi.
  - Tab filter platform dengan *fluid pill slider* (`layoutId="activeModalPlatformPill"`).
  - Animasi penghitungan angka dinamis menggunakan **GSAP (`gsap.to`)**.
  - Fitur **1-Klik Salin Handle (`@username`)** dengan konfirmasi visual `✓ Tersalin!`.
  - Tombol tautan langsung `Buka Profil ↗` ke platform media sosial resmi.

### 3. 📊 Dashboard Analitik Eksekutif 6-Pilar KAK (`/dashboard`)
- **Desain Modern Dual-Theme**: Tema *Navy Executive Dark Mode* dan *Clean Light Mode* dengan transisi halus tanpa flicker.
- **Visualisasi IEMS Scorecard Utama**: Indeks Efektivitas Media Sosial dengan animated counter GSAP dan badge mutu predikat (Sangat Efektif, Efektif, Cukup, Kurang).
- **Tab Navigasi Fluid**:
  - **Resume Eksekutif**: Ringkasan 6 Pilar KAK (Pilar 1 Jangkauan hingga Pilar 6 Harapan) yang memetakan seluruh indikator I-01 s/d I-16.
  - **Sebaran Wilayah (11 Kecamatan)**: Bar interaktif responden dan persentase kepuasan per kecamatan di Kabupaten Hulu Sungai Tengah.
  - **Daftar Akun Resmi OPD**: Tabel pencarian akun resmi per platform lengkap dengan fitur **➕ Input Akun Baru**.
  - **Data Mikro Responden**: Tabel respon real-time ber-paging dengan opsi filter wilayah dan klaster.
- **Mode Pratinjau Cerdas (Hybrid Live & Synthetic Fallback)**:
  - Otomatis menampilkan data live dari Supabase (`● Supabase Live`).
  - Bila data riil masih kosong, dashboard otomatis memuat 120 sampel realistis KAK (`Demo Sintetis`) agar tampilan grafik dan matriks tetap dapat dievaluasi.

---

## 📈 16 Indikator Resmi KAK

Aplikasi menghitung dan menyajikan 16 indikator statistik sektoral sesuai Tabel 10 Dokumen KAK:

| Kode | Nama Indikator | Sumber Data | Target / Acuan Mutu |
| :---: | :--- | :--- | :---: |
| **I-01** | Proporsi Responden Pengguna Media Sosial | Butir B1 | &gt; 85% |
| **I-02** | Tingkat Keterpaparan Akun Resmi Pemkab | Butir B2 (Klaster 1 & 2) | &gt; 70% |
| **I-03** | Proporsi Pengikut (*Follower*) Akun Resmi | Butir B2 (Klaster 1) | &gt; 40% |
| **I-04** | Sebaran Platform Media Sosial Responden | Butir B1 | Profil sebaran |
| **I-05** | Platform Media Sosial Utama Masyarakat | Butir B3 | Profil kanal prioritas |
| **I-06** | Proporsi Pengakses Rutin Konten Akun Resmi | Butir C1 (Harian/Mingguan) | &gt; 50% |
| **I-07** | Sebaran Kebutuhan Jenis Informasi | Butir C2 | Kebutuhan publik |
| **I-08** | Rata-rata Skor 4 Dimensi Kualitas Konten | Butir C3 (1 s/d 4) | &gt; 3.75 (Skala 5) |
| **I-09** | **Indeks Kualitas Konten (IKK)** | **Komposit Butir C3.1 – C3.4** | **&gt; 70.00 (Skala 100)** |
| **I-10** | Sumber Informasi yang Paling Dipercaya Warga | Butir B4 | Kredibilitas kanal |
| **I-11** | Proporsi Warga Aktif Berinteraksi di Medsos | Butir D1 (Sering/Kadang) | &gt; 45% |
| **I-12** | **Indeks Keterlibatan Publik (IKP)** | **Komposit Butir D1, D2, D4** | **&gt; 60.00 (Skala 100)** |
| **I-13** | Tingkat Kepercayaan Informasi Akun Resmi | Butir E1 | &gt; 75% |
| **I-14** | **Indeks Efektivitas Media Sosial (IEMS)** | **(IKK + IKP + SK + SM) / 4** | **&gt; 75.00 (Mutu Baik)** |
| **I-15** | Sebaran Hambatan Akses Informasi Publik | Butir F1 | Pemetaan kendala |
| **I-16** | Kesediaan Merekomendasikan Akun Resmi | Butir E4 (Bersedia) | &gt; 70% |

---

## 🧮 Rumus Indeks Komposit

Normalisasi butir skala Likert 1–5 ke skala indeks 0–100 menggunakan rumus KAK:
$$\text{Nilai Terkonversi} = \frac{\text{Skor Mentah} - 1}{4} \times 100$$

1. **Indeks Kualitas Konten (IKK)**:
   $$IKK = \frac{\text{Akurasi}(C3.1) + \text{Kejelasan}(C3.2) + \text{Kelengkapan}(C3.3) + \text{Daya Tarik}(C3.4)}{4}$$
2. **Indeks Keterlibatan Publik (IKP)**:
   Menggabungkan frekuensi interaksi harian ($D1$), inisiatif aduan/pertanyaan ($D2$), dan kepuasan atas tindak lanjut aduan ($D4$).
3. **Skor Kepuasan (SK) & Skor Manfaat (SM)**:
   Konversi penilaian butir $E2$ (Kepuasan Keseluruhan) dan butir $E3$ (Kemanfaatan Informasi).
4. **Indeks Efektivitas Media Sosial (IEMS)**:
   $$IEMS = \frac{IKK + IKP + SK + SM}{4}$$

**Kategori Mutu Capaian (Tabel 7 KAK)**:
- `80.00 – 100.00` : **Sangat Efektif (A)**
- `60.00 – 79.99` : **Efektif (B)**
- `40.00 – 59.99` : **Cukup Efektif (C)**
- `0.00 – 39.99` : **Kurang Efektif (D)**

---

## 🛠️ Arsitektur & Teknologi

```mermaid
flowchart TD
    A["Masyarakat / Responden Publik"] -->|Mengisi Kuesioner| B["Wizard Form (/survei)"]
    C["Bupati / Sekda / Pimpinan OPD"] -->|Pemantauan Real-time| D["Dashboard Eksekutif (/dashboard)"]
    
    B -->|POST /api/submit| E["Next.js Route Handlers (Server)"]
    D -->|Fetch Data & Export| E
    
    E -->|Skema surveisosmed| F[("Supabase PostgreSQL Database")]
    
    subgraph "Supabase Cloud (Schema: surveisosmed)"
        F --> G["Tabel surveisosmed.responses"]
        F --> H["View surveisosmed.v_indicator_summary"]
        F --> I["Row Level Security & Indexes"]
    end
```

| Layer | Teknologi | Peran / Keterangan |
| :--- | :--- | :--- |
| **Framework** | **Next.js 16.4.6** (Turbopack, App Router) | SSR, SSG, Route Handlers, dan Server Actions |
| **Library UI** | **React 19.3.0** | Komponen UI reaktif generasi terbaru |
| **Animasi** | **Motion 14** (`motion/react`) | Transisi tab fluid, layout animation, and modal spring physics |
| **Animasi Angka** | **GSAP 3.15** | Fluid counter count-up animasi skor IEMS, IKK, dan IKP |
| **Database** | **Supabase (PostgreSQL 15+)** | Skema terisolasi `surveisosmed` dengan RLS |
| **Styling** | **CSS Modules (Vanilla CSS)** | Zero-runtime CSS variables, fully responsive, glassmorphism |
| **Export Engine** | In-Memory CSV Exporter | Ekspor data responden terstruktur kompatibel Excel & SPSS |

---

## 🚀 Instalasi & Penggunaan

### 1. Kloning Repository
```bash
git clone https://github.com/hakiem17/surveisosmed.git
cd surveisosmed
```

### 2. Pasang Dependensi
```bash
npm install
```

### 3. Konfigurasi Lingkungan (`.env.local`)
Buat atau perbarui file `.env.local` di direktori utama:
```env
# Supabase Pemkab Hulu Sungai Tengah
NEXT_PUBLIC_SUPABASE_URL=https://pqswqiicvemaiyeqatjt.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_fiJsN_vh__yxEEuDiQ7h6w_s6T-1hln
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fiJsN_vh__yxEEuDiQ7h6w_s6T-1hln
NEXT_PUBLIC_SUPABASE_SCHEMA=surveisosmed
SUPABASE_SERVICE_ROLE_KEY=eyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 4. Jalankan Server Development
```bash
npm run dev
```
Buka aplikasi di peramban:
- **Landing Page**: [http://localhost:3000](http://localhost:3000)
- **Kuesioner Survei**: [http://localhost:3000/survei](http://localhost:3000/survei)
- **Dashboard Eksekutif**: [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

---

## 🗄️ Konfigurasi Database Supabase

Aplikasi menggunakan skema PostgreSQL terisolasi bernama **`surveisosmed`**.

1. Buka [Supabase SQL Editor](https://supabase.com/dashboard/project/pqswqiicvemaiyeqatjt/sql/new).
2. Salin dan jalankan seluruh isi file:  
   👉 [`supabase/schema_surveisosmed.sql`](supabase/schema_surveisosmed.sql)
3. Pastikan `surveisosmed` terdaftar pada menu **Project Settings → API → Data API Settings → Exposed schemas**.

---

## 📁 Struktur Direktori

```
surveisosmed/
├── docs/                     # Dokumen referensi KAK & Kuesioner resmi (DOCX)
├── public/                   # Asset ikon, logo Pemkab HST, dan favicon
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/logout/  # Endpoint logout sesi
│   │   │   ├── export/       # Ekspor dataset CSV kompatibel Excel/SPSS
│   │   │   ├── responses/    # API pengelolaan data mikro respon
│   │   │   └── submit/       # Endpoint submit kuesioner dengan validasi KAK
│   │   ├── dashboard/        # Dashboard 6-Pilar KAK & 16 Indikator
│   │   ├── login/            # Halaman login administrator
│   │   ├── survei/           # Wizard kuesioner multi-langkah responden
│   │   ├── globals.css       # Token warna, typography, dark/light theme
│   │   ├── layout.js         # Root layout dengan script tema
│   │   └── page.js           # Beranda landing page publik
│   ├── components/           # Komponen UI (Logo, ThemeToggle, GsapCounter)
│   ├── lib/                  # Logika survei, kalkulator indeks, akun resmi, Supabase client
│   └── proxy.js              # Middleware proteksi dan sinkronisasi sesi
└── supabase/                 # Skrip SQL DDL schema surveisosmed & migrasi
```

---

<div align="center">

**Pemerintah Kabupaten Hulu Sungai Tengah**  
*Mewujudkan Komunikasi Publik yang Efektif, Transparan, dan Terpercaya bagi Banua.*

</div>
