"use client";

import React, { useEffect, useState } from "react";
import { Copy, Check, Clock } from "lucide-react";

const ZONES = [
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "America/Chicago",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Pacific/Auckland",
];

export default function TimestampConverterTool() {
  const [nowSec, setNowSec] = useState<number>(() => Math.floor(Date.now() / 1000));
  const [tsInput, setTsInput] = useState<string>(() =>
    String(Math.floor(Date.now() / 1000))
  );
  const [dateInput, setDateInput] = useState<string>(() =>
    new Date().toISOString().slice(0, 16)
  );
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const parsedMs = (() => {
    const n = Number(tsInput.trim());
    if (!Number.isFinite(n)) return NaN;
    return Math.abs(n) > 1e12 ? n : n * 1000;
  })();
  const validDate = Number.isFinite(parsedMs) ? new Date(parsedMs) : null;

  const dateToUnix = (() => {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return null;
    return Math.floor(d.getTime() / 1000);
  })();

  const copy = async (val: string, key: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(key);
      setTimeout(() => setCopied(null), 1300);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      {/* Live UNIX Clock */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-brand-600 to-cyan-600 p-5 text-white shadow-sm">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider opacity-85">
            <Clock className="h-3.5 w-3.5" /> Live UNIX Timestamp (Seconds)
          </p>
          <p className="mt-1 font-mono text-3xl font-extrabold tabular-nums">
            {nowSec}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTsInput(String(nowSec))}
            className="rounded-xl bg-white/20 px-3.5 py-2 text-xs font-bold hover:bg-white/30"
          >
            Use Now
          </button>
          <button
            type="button"
            onClick={() => copy(String(nowSec), "now")}
            className="inline-flex items-center gap-1 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-900"
          >
            {copied === "now" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            Copy
          </button>
        </div>
      </div>

      {/* Converters */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2 rounded-2xl border border-black/[0.06] bg-slate-50/80 p-4 dark:border-cyan-500/20 dark:bg-slate-950/50">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            UNIX → Human Date
          </h3>
          <input
            type="text"
            value={tsInput}
            onChange={(e) => setTsInput(e.target.value)}
            placeholder="e.g. 1766350000 or milliseconds"
            className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
          />
          {validDate ? (
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              ISO: <code>{validDate.toISOString()}</code>
            </p>
          ) : (
            <p className="text-xs text-rose-500">Enter a valid numeric timestamp</p>
          )}
        </div>

        <div className="space-y-2 rounded-2xl border border-black/[0.06] bg-slate-50/80 p-4 dark:border-cyan-500/20 dark:bg-slate-950/50">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Human Date → UNIX
          </h3>
          <input
            type="datetime-local"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
          />
          {dateToUnix !== null && (
            <div className="flex items-center justify-between text-xs font-semibold text-brand-700 dark:text-cyan-300">
              <span>
                Seconds: <code>{dateToUnix}</code> · ms: <code>{dateToUnix * 1000}</code>
              </span>
              <button
                type="button"
                onClick={() => copy(String(dateToUnix), "d2u")}
                className="underline"
              >
                {copied === "d2u" ? "Copied" : "Copy"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 12 Timezones Grid */}
      {validDate && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {ZONES.map((tz) => {
            const formatted = new Intl.DateTimeFormat("en-US", {
              timeZone: tz,
              dateStyle: "medium",
              timeStyle: "medium",
            }).format(validDate);
            return (
              <div
                key={tz}
                className="rounded-xl border border-black/[0.06] bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-[11px] font-bold text-slate-400">{tz}</p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {formatted}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
