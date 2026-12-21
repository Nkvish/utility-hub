import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { AuthProvider } from "@/context/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { AuthModal } from "@/components/auth/AuthModal";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://utilityhub.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "UtilityHub — All-in-One Everyday Utility Hub",
    template: "%s",
  },
  description:
    "60+ privacy-first browser utilities & free HTML5 games: PDF tools, passport photo maker, A4 printables, invoice maker, converters, OCR, and 21 instant arcade, puzzle, kart, rhythm, alchemy & stunt games.",
  keywords: [
    "merge pdf online free",
    "passport size photo maker",
    "a4 ruled paper pdf generator",
    "client side ocr",
    "unit converter",
    "emi calculator",
    "qr code generator",
    "everyday utility tools",
  ],
  openGraph: {
    title: "UtilityHub — All-in-One Everyday Utility Hub",
    description:
      "Free browser-based PDF, image, printable A4, converter, calculator, and device-testing tools with zero file uploads.",
    url: siteUrl,
    siteName: "UtilityHub",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col font-sans">
        {adsenseClient && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
        <ThemeProvider>
          <AuthProvider>
            <AppShell>{children}</AppShell>
            <AuthModal />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
