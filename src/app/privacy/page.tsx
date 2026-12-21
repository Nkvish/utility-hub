import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — UtilityHub",
  description:
    "Learn how UtilityHub handles local browser processing, optional accounts, cookies, localStorage, and third-party advertising (Google AdSense).",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="bento-card space-y-5 p-6 sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-cyan-400">
            Legal & Transparency
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Privacy Policy
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Last updated: December 22, 2026
          </p>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            1. Local-First File Processing
          </h2>
          <p>
            UtilityHub is designed as a privacy-first browser application. Files
            you open in our PDF, image, OCR, audio, and stationery tools are
            processed directly on your own device using client-side JavaScript.
            Your files are not uploaded to or stored on UtilityHub servers.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            2. Local Storage & Game Saves
          </h2>
          <p>
            We use browser <code>localStorage</code> to save preferences (such as
            light/dark theme, pinned favorite tools, HTML5 game high scores, and
            in-progress saves for games like Orbit Energy Clicker and Alchemy
            Craft Lab). This data remains on your device and can be cleared at
            any time via your browser settings.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            3. Optional Accounts & Usage Analytics
          </h2>
          <p>
            All HTML5 games in the <code>/games</code> arcade are free to play
            without signing in. If you voluntarily create an account via email
            (powered by Supabase Authentication), we store your email address and
            basic tool-usage counts to provide account access and aggregate
            usage statistics. We never sell your personal information.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            4. Cookies & Third-Party Advertising (Google AdSense)
          </h2>
          <p>
            UtilityHub may display advertisements served by third-party vendors,
            including <strong>Google AdSense</strong>, to keep our tools and
            games free. Google and its partners use cookies (including the
            DoubleClick cookie) to serve ads based on a user&apos;s prior visits
            to this website or other websites.
          </p>
          <p>
            You may opt out of personalized advertising by visiting{" "}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-600 underline dark:text-cyan-400"
            >
              Google Ads Settings
            </a>
            , or learn more about how Google uses data on partner sites at{" "}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-600 underline dark:text-cyan-400"
            >
              Google Privacy &amp; Terms
            </a>
            .
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            5. Contact Us
          </h2>
          <p>
            If you have any questions about this Privacy Policy or want to
            request account deletion, please visit our{" "}
            <Link
              href="/contact"
              className="font-semibold text-brand-600 underline dark:text-cyan-400"
            >
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
