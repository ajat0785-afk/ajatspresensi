import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: "Presensi Guru & Karyawan — SD Negeri 2 Cimarel",
  description:
    "Sistem presensi harian, riwayat, dan rekap resmi guru & karyawan SD Negeri 2 Cimarel.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0f19",
};

const THEME_INIT_SCRIPT = `
(function(){
  try {
    var t = localStorage.getItem('sdn2_theme');
    var root = document.documentElement;
    root.classList.remove('light','dark');
    root.classList.add(t === 'light' ? 'light' : 'dark');
  } catch(e){}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased dark`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full font-sans selection:bg-emerald-400/20 selection:text-emerald-500">
        {children}
      </body>
    </html>
  );
}
