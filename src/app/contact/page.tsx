import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageSquare, Bug, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact — UtilityHub",
  description:
    "Get in touch with UtilityHub for feedback, bug reports, game requests, or sponsorship inquiries.",
};

export default function ContactPage() {
  const contactEmail =
    process.env.NEXT_PUBLIC_CONTACT_EMAIL || "support@utilityhub.app";

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="bento-card space-y-6 p-6 sm:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-cyan-400">
            Support &amp; Partnerships
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Contact UtilityHub
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Have a tool idea, game suggestion, bug report, privacy request, or
            sponsorship inquiry? Reach out anytime—we read every message.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-black/[0.06] bg-slate-50 p-5 dark:border-cyan-500/20 dark:bg-slate-900/70">
            <Mail className="h-5 w-5 text-brand-600 dark:text-cyan-400" />
            <h2 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
              Direct Email
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              For general support, AdSense/sponsorship inquiries, or privacy
              requests:
            </p>
            <a
              href={`mailto:${contactEmail}`}
              className="mt-2 inline-block text-sm font-bold text-brand-600 hover:underline dark:text-cyan-400"
            >
              {contactEmail}
            </a>
          </div>

          <div className="rounded-2xl border border-black/[0.06] bg-slate-50 p-5 dark:border-cyan-500/20 dark:bg-slate-900/70">
            <MessageSquare className="h-5 w-5 text-pink-500" />
            <h2 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
              GitHub Issues &amp; Requests
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Report bugs or suggest a new utility or HTML5 game directly on our
              repository:
            </p>
            <a
              href="https://github.com/Nkvish/utility-hub/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm font-bold text-brand-600 hover:underline dark:text-cyan-400"
            >
              github.com/Nkvish/utility-hub/issues
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-black/[0.06] pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:grid-cols-2">
          <div className="flex items-start gap-2">
            <Bug className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <span>
              <strong>Bug reports:</strong> Please include your browser/device
              and the tool or game URL.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <span>
              <strong>Sponsors:</strong> Banner &amp; featured game placements
              are available across <code>/games</code>.
            </span>
          </div>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400">
          See also:{" "}
          <Link href="/privacy" className="underline hover:text-brand-600">
            Privacy Policy
          </Link>{" "}
          ·{" "}
          <Link href="/terms" className="underline hover:text-brand-600">
            Terms of Service
          </Link>{" "}
          ·{" "}
          <Link href="/about" className="underline hover:text-brand-600">
            About
          </Link>
        </div>
      </div>
    </div>
  );
}
