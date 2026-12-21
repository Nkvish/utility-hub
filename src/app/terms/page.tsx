import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service — UtilityHub",
  description:
    "Terms and conditions for using UtilityHub everyday browser utilities and HTML5 games.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="bento-card space-y-5 p-6 sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-cyan-400">
            Legal & Transparency
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Terms of Service
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Last updated: December 22, 2026
          </p>
        </div>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using UtilityHub, you agree to be bound by these
            Terms of Service and our{" "}
            <Link
              href="/privacy"
              className="font-semibold text-brand-600 underline dark:text-cyan-400"
            >
              Privacy Policy
            </Link>
            . If you do not agree, please discontinue use of the site.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            2. Free Utilities &amp; HTML5 Games
          </h2>
          <p>
            UtilityHub provides free browser-based productivity utilities,
            calculators, printable generators, and original HTML5 arcade games
            for personal and educational use. We reserve the right to modify,
            update, or discontinue any tool or game at any time without notice.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            3. Acceptable Use
          </h2>
          <p>
            You agree not to misuse the service, attempt unauthorized access to
            our infrastructure, automate abusive traffic or invalid ad clicks, or
            use any tool for unlawful purposes.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            4. Disclaimer of Warranties
          </h2>
          <p>
            All tools, calculators (including financial, health, and tax
            estimators), and games are provided &ldquo;as is&rdquo; without
            warranties of any kind. Outputs are for informational and
            entertainment purposes only and do not constitute professional,
            legal, financial, or medical advice.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            5. Contact
          </h2>
          <p>
            Questions regarding these Terms can be sent through our{" "}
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
