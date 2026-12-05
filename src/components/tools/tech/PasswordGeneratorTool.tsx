"use client";

import React, { useMemo, useState } from "react";
import { RefreshCw, Copy, Check, ShieldCheck } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";

const LOWER = "abcdefghijkmnopqrstuvwxyz";
const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const DIGITS = "23456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{}?";
const ALL_LOWER = "abcdefghijklmnopqrstuvwxyz";
const ALL_UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const ALL_DIGITS = "0123456789";

function secureRandomInt(max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

export default function PasswordGeneratorTool() {
  const { executeWithAuth } = useTrackTool();
  const [length, setLength] = useState(16);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [avoidAmbiguous, setAvoidAmbiguous] = useState(true);
  const [password, setPassword] = useState("");
  const [customCheck, setCustomCheck] = useState("");
  const [copied, setCopied] = useState(false);

  const activeTarget = password || customCheck;

  const entropyStats = useMemo(() => {
    const str = activeTarget;
    if (!str) return { bits: 0, label: "Empty", color: "bg-slate-300", crackTime: "—" };
    let pool = 0;
    if (/[a-z]/.test(str)) pool += 26;
    if (/[A-Z]/.test(str)) pool += 26;
    if (/[0-9]/.test(str)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(str)) pool += 32;
    const bits = Math.round(str.length * Math.log2(Math.max(1, pool)));

    let label = "Weak";
    let color = "bg-rose-500";
    let crackTime = "Seconds to minutes";
    if (bits >= 80) {
      label = "Very Strong";
      color = "bg-emerald-500";
      crackTime = "Centuries+ (100B guesses/sec)";
    } else if (bits >= 60) {
      label = "Strong";
      color = "bg-sky-500";
      crackTime = "Years to decades";
    } else if (bits >= 40) {
      label = "Moderate";
      color = "bg-amber-500";
      crackTime = "Hours to days";
    }
    return { bits, label, color, crackTime };
  }, [activeTarget]);

  const handleGenerate = async () => {
    await executeWithAuth(
      "password-generator",
      "tech",
      () => {
        let charset = "";
        const guaranteed: string[] = [];
        const lSet = avoidAmbiguous ? LOWER : ALL_LOWER;
        const uSet = avoidAmbiguous ? UPPER : ALL_UPPER;
        const dSet = avoidAmbiguous ? DIGITS : ALL_DIGITS;

        if (useLower) {
          charset += lSet;
          guaranteed.push(lSet[secureRandomInt(lSet.length)]);
        }
        if (useUpper) {
          charset += uSet;
          guaranteed.push(uSet[secureRandomInt(uSet.length)]);
        }
        if (useDigits) {
          charset += dSet;
          guaranteed.push(dSet[secureRandomInt(dSet.length)]);
        }
        if (useSymbols) {
          charset += SYMBOLS;
          guaranteed.push(SYMBOLS[secureRandomInt(SYMBOLS.length)]);
        }

        if (!charset) charset = ALL_LOWER;

        const chars: string[] = [...guaranteed];
        while (chars.length < length) {
          chars.push(charset[secureRandomInt(charset.length)]);
        }

        // Fisher-Yates shuffle with CSPRNG
        for (let i = chars.length - 1; i > 0; i--) {
          const j = secureRandomInt(i + 1);
          [chars[i], chars[j]] = [chars[j], chars[i]];
        }

        setPassword(chars.slice(0, length).join(""));
        setCustomCheck("");
      },
      { length }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={password || customCheck}
          onChange={(e) => {
            setPassword("");
            setCustomCheck(e.target.value);
          }}
          placeholder="Click Generate or paste any password to check entropy..."
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-base font-semibold dark:border-slate-700 dark:bg-slate-800"
        />
        <button
          type="button"
          onClick={handleGenerate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Generate</span>
        </button>
        <button
          type="button"
          disabled={!activeTarget}
          onClick={async () => {
            await navigator.clipboard.writeText(activeTarget);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold disabled:opacity-40 dark:border-slate-700"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>

      {/* Entropy Bar */}
      <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-brand-600" />
            Strength: {entropyStats.label} ({entropyStats.bits} bits of entropy)
          </span>
          <span className="text-slate-500">Est. Brute-Force: {entropyStats.crackTime}</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className={`h-full transition-all ${entropyStats.color}`}
            style={{ width: `${Math.min(100, (entropyStats.bits / 100) * 100)}%` }}
          />
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <div>
          <div className="mb-1 flex justify-between text-xs font-semibold">
            <span>Password Length</span>
            <span>{length} characters</span>
          </div>
          <input
            type="range"
            min={8}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full accent-brand-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {(
            [
              ["Uppercase (A-Z)", useUpper, setUseUpper],
              ["Lowercase (a-z)", useLower, setUseLower],
              ["Numbers (0-9)", useDigits, setUseDigits],
              ["Symbols (!@#$)", useSymbols, setUseSymbols],
              ["Avoid Ambiguous (0/O, 1/l)", avoidAmbiguous, setAvoidAmbiguous],
            ] as const
          ).map(([label, checked, setter]) => (
            <label key={label} className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setter(e.target.checked)}
                className="rounded accent-brand-600"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
