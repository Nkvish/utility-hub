"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Copy, Check, Clock } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

const POPULAR_ZONES = [
  { id: "UTC", label: "UTC (Coordinated Universal Time)" },
  { id: "America/New_York", label: "New York (EST/EDT)" },
  { id: "America/Los_Angeles", label: "San Francisco / LA (PST/PDT)" },
  { id: "Europe/London", label: "London (GMT/BST)" },
  { id: "Europe/Berlin", label: "Berlin / Paris (CET/CEST)" },
  { id: "Asia/Dubai", label: "Dubai (GST)" },
  { id: "Asia/Kolkata", label: "Mumbai / Delhi (IST)" },
  { id: "Asia/Singapore", label: "Singapore (SGT)" },
  { id: "Asia/Tokyo", label: "Tokyo (JST)" },
  { id: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
];

export default function WorldClockTool() {
  const { executeWithAuth } = useTrackTool();
  const [now, setNow] = useState(() => new Date());
  const [meetingTime, setMeetingTime] = useState("14:00");
  const [meetingDate, setMeetingDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [baseZone, setBaseZone] = useState("America/New_York");
  const [cities, setCities] = useState<string[]>([
    "America/New_York",
    "Europe/London",
    "Asia/Kolkata",
    "Asia/Tokyo",
  ]);
  const [newCity, setNewCity] = useState("Asia/Dubai");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Build reference Date in baseZone using Intl offset
  const referenceUtcDate = (() => {
    const [y, m, d] = meetingDate.split("-").map(Number);
    const [hh, mm] = meetingTime.split(":").map(Number);
    if (!y || !m || !d || isNaN(hh) || isNaN(mm)) return new Date();
    const approxUtc = new Date(Date.UTC(y, m - 1, d, hh, mm));
    // Calculate offset of baseZone at approxUtc
    const tzStr = approxUtc.toLocaleString("en-US", { timeZone: baseZone });
    const utcStr = approxUtc.toLocaleString("en-US", { timeZone: "UTC" });
    const diffMs = new Date(tzStr).getTime() - new Date(utcStr).getTime();
    return new Date(approxUtc.getTime() - diffMs);
  })();

  const formatInZone = (date: Date, tz: string) =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date);

  const getHourInZone = (date: Date, tz: string) => {
    const h = Number(
      new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        hour: "numeric",
        hour12: false,
      }).format(date)
    );
    return h === 24 ? 0 : h;
  };

  const handleCopySchedule = async () => {
    await executeWithAuth(
      "world-clock",
      "time",
      async () => {
        const lines = cities.map(
          (tz) => `• ${tz}: ${formatInZone(referenceUtcDate, tz)}`
        );
        await navigator.clipboard.writeText(
          `Proposed Meeting Time:\n${lines.join("\n")}`
        );
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      },
      { citiesCount: cities.length }
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold">Base Time Zone</label>
          <select
            value={baseZone}
            onChange={(e) => setBaseZone(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
          >
            {POPULAR_ZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Meeting Date</label>
          <input
            type="date"
            value={meetingDate}
            onChange={(e) => setMeetingDate(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Meeting Time</label>
          <input
            type="time"
            value={meetingTime}
            onChange={(e) => setMeetingTime(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={newCity}
          onChange={(e) => setNewCity(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
        >
          {POPULAR_ZONES.map((z) => (
            <option key={z.id} value={z.id}>
              {z.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            if (!cities.includes(newCity)) setCities([...cities, newCity]);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Zone</span>
        </button>

        <button
          type="button"
          onClick={handleCopySchedule}
          className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Copied Invite Times" : "Copy Meeting Invite"}</span>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {cities.map((tz) => {
          const hour = getHourInZone(referenceUtcDate, tz);
          const isBusiness = hour >= 9 && hour <= 18;
          return (
            <div
              key={tz}
              className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 dark:border-slate-800"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {tz.split("/").pop()?.replace("_", " ")}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isBusiness
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {isBusiness ? "Business Hours" : "Off Hours"}
                  </span>
                </div>
                <p className="mt-1 text-base font-semibold text-brand-600 dark:text-brand-400">
                  {formatInZone(referenceUtcDate, tz)}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                  <Clock className="h-3 w-3" /> Now: {formatInZone(now, tz)}
                </p>
              </div>
              {cities.length > 1 && (
                <button
                  type="button"
                  onClick={() => setCities(cities.filter((c) => c !== tz))}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  aria-label="Remove timezone"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
