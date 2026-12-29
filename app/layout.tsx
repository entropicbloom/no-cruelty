import type { Metadata, Viewport } from "next";
import { Gabarito } from "next/font/google";
import "./globals.css";
import { OG_IMAGE, SITE, SITE_NAME } from "../lib/seo";

// served by the site itself (next/font): the visitor's browser asks Google for nothing
const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito", display: "swap" });

const DESCRIPTION =
  "Welches Label im Regal ist für die Tiere am besten? Nach Laden und Produkt sortiert, mit Bewertungen des Schweizer Tierschutz STS.";

export const metadata: Metadata = {
  // Google shows the icon beside a result: a .ico and a PNG of at least 48 px besides the SVG
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: "/apple-icon.png",
  },
  // installable on the home screen; no service worker, the site needs the network anyway. iOS keeps the page below
  // the status bar and above the home bar by itself, as long as the viewport does not ask to cover them
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Tierwohl", statusBarStyle: "default" },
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
  themeColor: "#8ccdf5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de-CH" className={gabarito.variable}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
