import type { Metadata, Viewport } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const serif = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  axes: ["opsz", "SOFT"]
});

export const metadata: Metadata = {
  title: "Pikiren Sideban",
  description: "Second brain by dr. miskhel",
  manifest: "/manifest.webmanifest",
  applicationName: "Pikiren Sideban",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Pikiren Sideban"
  }
};

export const viewport: Viewport = {
  themeColor: "#0B1220",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${serif.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
