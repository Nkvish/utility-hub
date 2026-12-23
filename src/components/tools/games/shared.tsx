"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, Volume2, VolumeX, Trophy, Sparkles } from "lucide-react";

/**
 * Policy-safe display ad slot placeholder.
 * When NEXT_PUBLIC_ADSENSE_CLIENT is configured, renders a responsive AdSense unit.
 * Otherwise renders a subtle, non-intrusive sponsor/ad placeholder slot.
 * Always keep ad slots OUTSIDE interactive game canvases to avoid accidental clicks.
 */
export function AdSlot({
  slotId = "default",
  label = "Advertisement / Sponsor Slot",
  className = "",
}: {
  slotId?: string;
  label?: string;
  className?: string;
}) {
  const client =
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-4346963032538227";
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!client || pushedRef.current) return;
    pushedRef.current = true;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // AdSense script blocked or not yet loaded
    }
  }, [client]);

  if (client && slotId !== "default") {
    return (
      <div
        className={`w-full overflow-hidden rounded-2xl border border-black/[0.05] bg-slate-50/70 p-2 text-center dark:border-cyan-500/15 dark:bg-slate-950/50 ${className}`}
      >
        <p className="mb-1 text-[9px] font-semibold uppercase tracking-widest text-slate-400">
          Advertisement
        </p>
        <ins
          className="adsbygoogle block"
          style={{ display: "block" }}
          data-ad-client={client}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex min-h-[76px] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-slate-50/60 px-4 py-3 text-center dark:border-cyan-500/20 dark:bg-slate-950/40 ${className}`}
    >
      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-cyan-400/70">
        <Sparkles className="h-3 w-3" />
        {label}
      </span>
      <span className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
        Ready for Google AdSense (set <code>NEXT_PUBLIC_ADSENSE_CLIENT</code>) or a direct brand sponsor banner
      </span>
    </div>
  );
}

/**
 * Persists a numeric high score in localStorage (higher-is-better or lower-is-better).
 */
export function useHighScore(gameId: string, lowerIsBetter = false) {
  const key = `utilityhub_hs_${gameId}`;
  const [best, setBest] = useState<number>(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const val = Number(raw);
        if (Number.isFinite(val) && val > 0) setBest(val);
      }
    } catch {
      // ignore storage errors
    }
  }, [key]);

  const submitScore = useCallback(
    (score: number) => {
      if (!Number.isFinite(score) || score <= 0) return false;
      let isNew = false;
      setBest((prev) => {
        const beat =
          prev === 0 || (lowerIsBetter ? score < prev : score > prev);
        if (beat) {
          isNew = true;
          try {
            localStorage.setItem(key, String(score));
          } catch {
            // ignore
          }
          return score;
        }
        return prev;
      });
      return isNew;
    },
    [key, lowerIsBetter]
  );

  return { best, submitScore };
}

/**
 * Lightweight Web Audio synthesizer for arcade sound effects — zero external files.
 */
export function useGameSound() {
  const [muted, setMuted] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  const playTone = useCallback(
    (
      freq: number,
      duration = 0.09,
      type: OscillatorType = "sine",
      gainPeak = 0.08
    ) => {
      if (muted || typeof window === "undefined") return;
      try {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AC) return;
        if (!ctxRef.current) ctxRef.current = new AC();
        const ctx = ctxRef.current;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(gainPeak, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          ctx.currentTime + duration
        );
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        // audio blocked
      }
    },
    [muted]
  );

  const sfx = {
    click: () => playTone(520, 0.05, "triangle", 0.05),
    score: () => playTone(660, 0.09, "sine", 0.07),
    coin: () => {
      playTone(880, 0.07, "sine", 0.06);
      setTimeout(() => playTone(1180, 0.1, "sine", 0.06), 55);
    },
    win: () => {
      playTone(523, 0.1, "triangle", 0.07);
      setTimeout(() => playTone(659, 0.1, "triangle", 0.07), 90);
      setTimeout(() => playTone(784, 0.22, "triangle", 0.08), 180);
    },
    fail: () => {
      playTone(260, 0.14, "sawtooth", 0.05);
      setTimeout(() => playTone(180, 0.24, "sawtooth", 0.05), 110);
    },
    jump: () => playTone(380, 0.08, "sine", 0.05),
    hit: () => playTone(210, 0.06, "square", 0.04),
  };

  return { muted, setMuted, toggleMute: () => setMuted((m) => !m), sfx };
}

export interface GameStat {
  label: string;
  value: string | number;
  highlight?: boolean;
}

/**
 * Shared chrome around every game: live stats bar, mute/restart controls,
 * responsive content area, controls hint, and a policy-safe AdSlot underneath.
 */
export function GameFrame({
  stats = [],
  best,
  bestLabel = "Best",
  onReset,
  resetLabel = "New Game",
  muted,
  onToggleMute,
  extraControls,
  hint,
  children,
  adSlotId,
}: {
  stats?: GameStat[];
  best?: number | string;
  bestLabel?: string;
  onReset?: () => void;
  resetLabel?: string;
  muted?: boolean;
  onToggleMute?: () => void;
  extraControls?: React.ReactNode;
  hint?: string;
  children: React.ReactNode;
  adSlotId?: string;
}) {
  return (
    <div className="space-y-4">
      {/* HUD / Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-black/[0.06] bg-slate-50/90 p-2.5 dark:border-cyan-500/20 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-center gap-2">
          {stats.map((s) => (
            <div
              key={s.label}
              className={`rounded-xl px-3 py-1.5 text-center ${
                s.highlight
                  ? "bg-brand-600/10 text-brand-700 dark:bg-cyan-500/20 dark:text-cyan-200"
                  : "bg-white text-slate-800 shadow-sm dark:bg-slate-900 dark:text-slate-100"
              }`}
            >
              <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
                {s.label}
              </span>
              <span className="text-sm font-extrabold tabular-nums">
                {s.value}
              </span>
            </div>
          ))}
          {best !== undefined && (
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              <Trophy className="h-3.5 w-3.5 shrink-0" />
              <div>
                <span className="block text-[9px] font-bold uppercase tracking-wider opacity-75">
                  {bestLabel}
                </span>
                <span className="text-sm font-extrabold tabular-nums">
                  {best}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {extraControls}
          {onToggleMute && (
            <button
              type="button"
              onClick={onToggleMute}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/[0.08] bg-white text-slate-600 transition hover:bg-slate-100 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-cyan-300"
              aria-label={muted ? "Unmute sound" : "Mute sound"}
              title={muted ? "Unmute sound" : "Mute sound"}
            >
              {muted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
          )}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{resetLabel}</span>
            </button>
          )}
        </div>
      </div>

      {/* Playable Game Area */}
      <div className="flex flex-col items-center justify-center">{children}</div>

      {hint && (
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </p>
      )}

      {/* Policy-Safe Ad Slot outside the interactive game area */}
      <AdSlot slotId={adSlotId} className="mt-2" />
    </div>
  );
}
