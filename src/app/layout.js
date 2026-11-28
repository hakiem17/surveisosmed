import { Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://surveisosmed.hstkab.go.id"),
  title: {
    default: "Survei Efektivitas Media Sosial — Pemkab Hulu Sungai Tengah 2026",
    template: "%s · Survei Medsos Pemkab HST 2026",
  },
  description:
    "Survei Efektivitas Pemanfaatan Media Sosial sebagai Sarana Komunikasi Publik Pemerintah Kabupaten Hulu Sungai Tengah Tahun 2026, diselenggarakan Diskominfo SP Kab. HST. Anonim, 5–7 menit.",
  openGraph: {
    title: "Survei Efektivitas Media Sosial — Pemkab Hulu Sungai Tengah 2026",
    description:
      "Berikan penilaian dan aspirasi Anda terhadap akun media sosial resmi Pemerintah Kabupaten Hulu Sungai Tengah. Partisipasi Anda sangat berarti demi keterbukaan informasi yang lebih baik.",
    locale: "id_ID",
    type: "website",
    siteName: "Survei Medsos Pemkab HST 2026",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport = {
  themeColor: "#070b16",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" data-theme="dark" data-scroll-behavior="smooth" className={jakarta.variable} suppressHydrationWarning>
      <body>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var saved = localStorage.getItem('surveimedsos-theme');
                var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
                var theme = saved || (prefersLight ? 'light' : 'dark');
                document.documentElement.setAttribute('data-theme', theme);
              } catch(e) {}
            `,
          }}
        />
        <div className="ambient" aria-hidden="true">
          <div className="grid-bg" />
        </div>
        {children}
      </body>
    </html>
  );
}
