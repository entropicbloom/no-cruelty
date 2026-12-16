import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk } from "next/font/google";
import "./globals.css";
import { OG_IMAGE, SITE, SITE_NAME } from "../lib/seo";

const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-familjen", display: "swap" });

const DESCRIPTION =
  "Welches Label im Regal ist für die Tiere am besten? Nach Laden und Produkt sortiert, mit Bewertungen des Schweizer Tierschutz STS.";

export const metadata: Metadata = {
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
  metadataBase: new URL(SITE),
  title: SITE_NAME,
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "de_CH", title: SITE_NAME, description: DESCRIPTION, images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: DESCRIPTION, images: [OG_IMAGE] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#edf0e8",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de-CH" className={familjen.variable}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
