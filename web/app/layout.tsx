import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Cormorant_Garamond, Unbounded } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SmoothScroll } from "@/components/SmoothScroll";
import { IdiomaProvider } from "@/components/Idioma";
import { AdminBar } from "@/components/AdminBar";
import "./globals.css";
import "./cinema.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans", display: "swap" });
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const largo = Unbounded({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-largo", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://vinovimwindows.vercel.app"),
  title: "Vinovim Windows Format · Formatar o Windows sem pen-drive",
  description:
    "Formate e reinstale o Windows 10 e 11 sem pen-drive, ou repare o \"Repor este PC\" avariado. Gratuito, com o instalador oficial da Microsoft.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "Vinovim Windows Format",
    description: "Formate o Windows 10 e 11 sem pen-drive.",
    type: "website",
    locale: "pt_PT",
    url: "/",
    siteName: "Vinovim Windows Format",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vinovim Windows Format",
    description: "Formate o Windows 10 e 11 sem pen-drive.",
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#050506", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" suppressHydrationWarning className={`${geist.variable} ${geistMono.variable} ${serif.variable} ${largo.variable}`}>
      <body>
        <IdiomaProvider>
          <SmoothScroll />
          {children}
          <AdminBar />
        </IdiomaProvider>
        <Analytics />
      </body>
    </html>
  );
}
