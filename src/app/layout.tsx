import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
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
    "37+ privacy-first browser utilities: PDF tools, passport photo maker, A4 printables, converters, calculators, OCR, and device testers with zero server storage.",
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
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col font-sans">
        <ThemeProvider>
          <AuthProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <AuthModal />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
