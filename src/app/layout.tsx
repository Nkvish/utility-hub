import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { AuthProvider } from "@/context/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { AuthModal } from "@/components/auth/AuthModal";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://utilityhub.vercel.app";

const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-4346963032538227";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "UtilityHub — All-in-One Everyday Utility Hub",
    template: "%s",
  },
  description:
    "80+ privacy-first browser utilities & free HTML5 games: PDF tools, background remover, color palettes, JSON formatter, passport photos, habit tracker, bio builder & 21 instant arcade games.",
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
  other: {
    "google-adsense-account": ADSENSE_CLIENT,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans">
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
