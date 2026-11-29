import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk } from "next/font/google";
import "./globals.css";

const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-familjen", display: "swap" });

export const metadata: Metadata = {
  title: "Tierwohl im Laden",
  description: "Welches Label im Regal ist für die Tiere am besten? Nach Laden und Produkt sortiert, mit Bewertungen des Schweizer Tierschutz STS.",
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
