"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Sparkles,
  Flame,
  ExternalLink,
  Share2,
  Check,
  ChevronDown,
  Award,
  ThumbsUp,
  ThumbsDown,
  Gamepad2,
  Wrench,
  MessageSquareQuote,
  ListOrdered,
} from "lucide-react";
import { GENRE_EDITORIAL_LABELS, type BlogPost } from "@/lib/blogTypes";
import { BlogVisual } from "@/components/blog/BlogVisual";
import { AdSlot } from "@/components/tools/games/shared";

function asText(v: unknown): string {
  if (typeof v === "string") return v;
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (o.label && o.value) return `${String(o.label)}: ${String(o.value)}`;
    if (o.title && o.detail) return `${String(o.title)}: ${String(o.detail)}`;
    if (o.text) return String(o.text);
    return Object.values(o).map(String).join(" — ");
  }
  return v == null ? "" : String(v);
}

function normScore(n: number): number {
  const scaled = n > 10 ? n / 10 : n;
  return Math.min(10, Math.max(0, Number(scaled.toFixed(1))));
}

export function BlogArticleView({
  post,
  relatedPosts = [],
}: {
  post: BlogPost;
  relatedPosts?: BlogPost[];
}) {
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const genreLabels = GENRE_EDITORIAL_LABELS[post.category] ?? GENRE_EDITORIAL_LABELS.news;

  useEffect(() => {
    const onScroll = () => {
      const total =
        document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setProgress(100);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative">
      {/* Sticky Reading Progress Bar */}
      <div className="fixed inset-x-0 top-14 z-20 h-1 bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-pink-500 via-brand-600 to-cyan-400 transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <article className="mx-auto max-w-4xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">
        {/* Top Nav Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/blog"
            className="bento-card inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white dark:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Blog Posts</span>
          </Link>

          <button
            type="button"
            onClick={share}
            className="bento-card inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white dark:text-slate-200"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            <span>{copied ? "Link Copied!" : "Share Article"}</span>
          </button>
        </div>

        {/* Hero Header */}
        <header className="animate-blog-fade-up space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {post.traffic && (
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-3 py-1 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300">
                <Flame className="h-3.5 w-3.5" />
                {post.traffic} searches {post.geo ? `(${post.geo})` : ""}
              </span>
            )}
            {post.sourceType === "rss-ai" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/15 px-3 py-1 text-violet-700 dark:text-violet-300">
                <Sparkles className="h-3.5 w-3.5" /> AI Deep-Dive
              </span>
            )}
            {post.sourceType === "rss-live" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-amber-800 dark:text-amber-300">
                <Sparkles className="h-3.5 w-3.5" /> Quick RSS Briefing
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              {post.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              {post.readMinutes} min read
            </span>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl sm:leading-tight">
            {post.title}
          </h1>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {post.subtitle}
          </p>

          <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-cyan-500 font-bold text-white">
              U
            </div>
            <span>
              By <strong className="text-slate-800 dark:text-slate-200">{post.author}</strong>
            </span>
          </div>

          <BlogVisual
            category={post.category}
            title={post.title}
            picture={post.picture}
            pictureSource={post.pictureSource}
            className="shadow-xl"
          />
        </header>

        {/* Key Takeaways Box */}
        <section className="animate-blog-fade-up bento-card border-l-4 border-l-brand-600 p-5 dark:border-l-cyan-400">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-700 dark:text-cyan-300">
            <Sparkles className="h-4 w-4" />
            <span>Key Takeaways</span>
          </div>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
            {post.keyTakeaways.map((kt, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{asText(kt)}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Product Review Score + Animated Rating Bars + Specs */}
        {(post.ratings?.length || post.specs?.length) && (
          <section className="animate-blog-fade-up grid grid-cols-1 gap-4 md:grid-cols-12">
            {post.ratings && post.ratings.length > 0 && (
              <div className="bento-card p-5 md:col-span-6">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Editorial Scorecard
                    </p>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {post.verdictTag || "Deep-Dive Ratings"}
                    </h2>
                  </div>
                  {post.overallScore && (
                    <div className="flex h-14 w-14 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-cyan-500 text-white shadow-md">
                      <span className="text-lg font-extrabold leading-none">
                        {normScore(post.overallScore).toFixed(1)}
                      </span>
                      <span className="text-[9px] font-semibold opacity-85">
                        / 10
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {post.ratings.map((r, idx) => {
                    const sc = normScore(r.score);
                    return (
                    <div key={r.label} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700 dark:text-slate-300">
                          {r.label}
                        </span>
                        <span className="tabular-nums text-brand-600 dark:text-cyan-300">
                          {sc.toFixed(1)}/10
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="animate-blog-bar h-full rounded-full bg-gradient-to-r from-brand-600 to-cyan-400"
                          style={{
                            width: `${Math.min(100, sc * 10)}%`,
                            animationDelay: `${idx * 120}ms`,
                          }}
                        />
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            )}

            {post.specs && post.specs.length > 0 && (
              <div
                className={`bento-card p-5 ${
                  post.ratings?.length ? "md:col-span-6" : "md:col-span-12"
                }`}
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  At a Glance
                </p>
                <h2 className="mb-3 text-base font-extrabold text-slate-900 dark:text-white">
                  Quick Specs &amp; Details
                </h2>
                <dl className="divide-y divide-black/[0.05] text-xs dark:divide-slate-800">
                  {post.specs.map((row) => (
                    <div key={row.label} className="flex justify-between gap-3 py-2">
                      <dt className="shrink-0 font-semibold text-slate-500 dark:text-slate-400">
                        {row.label}
                      </dt>
                      <dd className="text-right font-semibold text-slate-900 dark:text-slate-100">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </section>
        )}

        {/* Top In-Article Policy-Safe Ad Slot */}
        <AdSlot label="Article Sponsor / Ad Slot" />

        {/* Body Sections */}
        <div className="space-y-7">
          {post.sections.map((section, idx) => (
            <section
              key={section.heading}
              className="animate-blog-fade-up space-y-3"
              style={{ animationDelay: `${Math.min(idx * 90, 360)}ms` }}
            >
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, pi) => (
                <p
                  key={pi}
                  className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300"
                >
                  {p}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="space-y-2 rounded-2xl border border-black/[0.05] bg-slate-50/80 p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
                  {section.bullets.map((b, bi) => (
                    <li key={bi} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600 dark:bg-cyan-400" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {section.callout && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm font-medium text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
                  {section.callout}
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Ranked Highlights / Best Movies / Standout Moments / Key Picks */}
        {post.highlights && post.highlights.length > 0 && (
          <section className="animate-blog-fade-up bento-card space-y-4 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ListOrdered className="h-5 w-5 text-brand-600 dark:text-cyan-400" />
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                {post.highlightsTitle || genreLabels.highlights}
              </h2>
            </div>
            <div className="space-y-3">
              {post.highlights.map((h, i) => (
                <div
                  key={`${h.title}-${i}`}
                  className="flex items-start gap-3.5 rounded-2xl border border-black/[0.05] bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-cyan-500 text-xs font-extrabold text-white shadow-sm">
                    #{h.rank ?? i + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {h.title}
                      </h3>
                      {h.badge && (
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                          {h.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {h.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Genre-Native Comparison Block (e.g., Pros/Cons for products, Best/Worst Moments for actors, Facts/Open Questions for news) */}
        {(post.pros.length > 0 || post.cons.length > 0) && (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-500/30 dark:bg-emerald-950/25">
              <h2 className="mb-3 inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <ThumbsUp className="h-4 w-4" />{" "}
                {post.compareLeftTitle || genreLabels.left}
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-800 dark:text-emerald-100">
                {post.pros.map((pro, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{asText(pro)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 dark:border-rose-500/30 dark:bg-rose-950/25">
              <h2 className="mb-3 inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                <ThumbsDown className="h-4 w-4" />{" "}
                {post.compareRightTitle || genreLabels.right}
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-800 dark:text-rose-100">
                {post.cons.map((con, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    <span>{asText(con)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* What People & Experts Are Saying */}
        {post.voices && post.voices.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquareQuote className="h-5 w-5 text-violet-500 dark:text-cyan-400" />
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                {post.voicesTitle || genreLabels.voices}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {post.voices.map((v, i) => (
                <div key={`${v.role}-${i}`} className="bento-card p-4">
                  <span className="inline-block rounded-full bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:bg-cyan-500/15 dark:text-cyan-300">
                    {v.role}
                  </span>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    &ldquo;{v.take}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Who Should Buy / Skip */}
        {(post.whoShouldBuy?.length || post.whoShouldSkip?.length) && (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {post.whoShouldBuy && post.whoShouldBuy.length > 0 && (
              <div className="bento-card p-5">
                <h3 className="mb-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  ✅ {genreLabels.buyTitle || "Who It Fits Best"}
                </h3>
                <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {post.whoShouldBuy.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}
            {post.whoShouldSkip && post.whoShouldSkip.length > 0 && (
              <div className="bento-card p-5">
                <h3 className="mb-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  ⏭️ {genreLabels.skipTitle || "Who Can Skip It"}
                </h3>
                <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {post.whoShouldSkip.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Conclusion & Verdict */}
        <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-xl sm:p-8">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            <Award className="h-3.5 w-3.5" />
            <span>{post.verdictLabel || genreLabels.verdict}</span>
            {post.overallScore ? `· ${normScore(post.overallScore).toFixed(1)}/10` : ""}
          </div>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-100">
            {post.conclusion}
          </p>
        </section>

        {/* Source Coverage Links (for RSS Trends) */}
        {post.sources && post.sources.length > 0 && (
          <section className="bento-card space-y-3 p-5">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-cyan-300">
              Source Coverage
            </h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {post.sources.map((src, i) => (
                <a
                  key={i}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-2 rounded-xl border border-black/[0.06] bg-slate-50 p-3 text-xs transition hover:border-brand-500 hover:bg-white dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-cyan-400"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {src.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {src.source}
                    </p>
                  </div>
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Interactive FAQ Accordion */}
        {post.faqs.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
            {post.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question} className="bento-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold text-slate-900 dark:text-white"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-black/[0.05] px-4 py-3 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {/* Cross-Promo UtilityHub Tools & Games */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link
            href="/"
            className="bento-card bento-card-hover flex items-center gap-3 p-4"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/10 text-brand-600 dark:bg-cyan-500/15 dark:text-cyan-300">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Explore 59 Free Browser Tools
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                PDFs, passport photos, OCR &amp; more — zero uploads.
              </p>
            </div>
          </Link>

          <Link
            href="/games"
            className="bento-card bento-card-hover flex items-center gap-3 p-4"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/10 text-pink-600 dark:bg-pink-500/20 dark:text-pink-300">
              <Gamepad2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Play 21 Free HTML5 Games
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Kart arena, rhythm, alchemy craft &amp; puzzles.
              </p>
            </div>
          </Link>
        </section>

        {/* Bottom Ad Slot */}
        <AdSlot label="Article Footer Ad / Sponsor Slot" />

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section className="space-y-3 pt-2">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              More From UtilityHub Blog
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {relatedPosts.slice(0, 2).map((rp) => (
                <Link
                  key={rp.slug}
                  href={`/blog/${rp.slug}`}
                  className="bento-card bento-card-hover overflow-hidden p-3"
                >
                  <BlogVisual
                    category={rp.category}
                    title={rp.title}
                    picture={rp.picture}
                    compact
                  />
                  <h3 className="mt-3 line-clamp-2 text-sm font-bold text-slate-900 dark:text-white">
                    {rp.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {rp.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
