"use client";

import React, { useState } from "react";
import { RefreshCw, Copy, Check, Download } from "lucide-react";

const FIRST = ["Aarav", "Maya", "Liam", "Sofia", "Noah", "Ananya", "Lucas", "Zara", "Ethan", "Priya", "Aria", "Leo"];
const LAST = ["Patel", "Smith", "Sharma", "Garcia", "Kim", "Brown", "Nair", "Johnson", "Lee", "Mehta", "Chen", "Davis"];
const CITIES = ["Austin", "London", "Bengaluru", "Toronto", "Dubai", "Singapore", "Berlin", "Tokyo", "Sydney"];
const DOMAINS = ["example.com", "mailtest.dev", "demoapp.io", "sandbox.local"];
const ROLES = ["Product Designer", "Full-Stack Dev", "QA Engineer", "Data Analyst", "Growth Lead", "Creator"];

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randUuid = () =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });

interface Row {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  role: string;
  balance: number;
}

function makeRows(count: number): Row[] {
  return Array.from({ length: count }, () => {
    const f = pick(FIRST);
    const l = pick(LAST);
    return {
      id: randUuid(),
      fullName: `${f} ${l}`,
      email: `${f.toLowerCase()}.${l.toLowerCase()}${Math.floor(10 + Math.random() * 89)}@${pick(DOMAINS)}`,
      phone: `+1-555-${String(Math.floor(100 + Math.random() * 899))}-${String(Math.floor(1000 + Math.random() * 8999))}`,
      city: pick(CITIES),
      role: pick(ROLES),
      balance: Number((Math.random() * 9500).toFixed(2)),
    };
  });
}

export default function RandomDataGeneratorTool() {
  const [count, setCount] = useState(5);
  const [format, setFormat] = useState<"json" | "csv">("json");
  const [rows, setRows] = useState<Row[]>(() => makeRows(5));
  const [copied, setCopied] = useState(false);

  const output =
    format === "json"
      ? JSON.stringify(rows, null, 2)
      : [
          "id,fullName,email,phone,city,role,balance",
          ...rows.map(
            (r) =>
              `${r.id},"${r.fullName}",${r.email},${r.phone},"${r.city}","${r.role}",${r.balance}`
          ),
        ].join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  const download = () => {
    const blob = new Blob([output], {
      type: format === "json" ? "application/json" : "text/csv",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `mock-data.${format}`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span>Rows:</span>
            <input
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => {
                const n = Math.max(1, Math.min(100, Number(e.target.value) || 1));
                setCount(n);
                setRows(makeRows(n));
              }}
              className="w-16 rounded-xl border border-black/[0.08] bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </label>
          <div className="flex rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800">
            {(["json", "csv"] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase ${
                  format === fmt
                    ? "bg-brand-600 text-white dark:bg-cyan-500 dark:text-slate-950"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setRows(makeRows(count))}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white dark:bg-cyan-500 dark:text-slate-950"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Regenerate
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={download}
            className="inline-flex items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
          >
            <Download className="h-3.5 w-3.5" /> Download .{format}
          </button>
        </div>
      </div>

      <pre className="max-h-[420px] overflow-auto rounded-2xl bg-slate-950 p-4 font-mono text-xs text-cyan-200">
        {output}
      </pre>
    </div>
  );
}
