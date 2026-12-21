"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

interface Note {
  id: number;
  lane: 0 | 1 | 2 | 3;
  timeMs: number;
  hit: boolean;
  missed: boolean;
}

const LANE_COLORS = [
  "from-pink-500 to-rose-500",
  "from-cyan-400 to-sky-500",
  "from-emerald-400 to-green-500",
  "from-amber-400 to-orange-500",
];
const LANE_KEYS = ["D / ←", "F / ↓", "J / ↑", "K / →"];
const LANE_ICONS = [ArrowLeft, ArrowDown, ArrowUp, ArrowRight];
const SONG_LENGTH_MS = 28000;
const TRAVEL_MS = 1650;

function generateTrack(bpm: number): Note[] {
  const step = 60000 / bpm;
  const notes: Note[] = [];
  let id = 1;
  for (let t = 1400; t < SONG_LENGTH_MS - 800; t += step) {
    const lane = Math.floor(Math.random() * 4) as 0 | 1 | 2 | 3;
    notes.push({ id: id++, lane, timeMs: t, hit: false, missed: false });
    if (Math.random() < 0.22 && bpm >= 120) {
      const other = ((lane + 2) % 4) as 0 | 1 | 2 | 3;
      notes.push({
        id: id++,
        lane: other,
        timeMs: t + step / 2,
        hit: false,
        missed: false,
      });
    }
  }
  return notes.sort((a, b) => a.timeMs - b.timeMs);
}

export default function RhythmBeatGame() {
  const { best, submitScore } = useHighScore("rhythm-beat");
  const { muted, toggleMute, sfx } = useGameSound();
  const sfxRef = useRef(sfx);
  sfxRef.current = sfx;

  const [bpm, setBpm] = useState(118);
  const [phase, setPhase] = useState<"idle" | "playing" | "done">("idle");
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [judgment, setJudgment] = useState("");
  const [nowMs, setNowMs] = useState(0);
  const [activeLane, setActiveLane] = useState<number | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);

  const startRef = useRef<number>(0);
  const notesRef = useRef<Note[]>([]);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const lastBeatRef = useRef(-1);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playKick = useCallback(() => {
    if (muted || typeof window === "undefined") return;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AC();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(130, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(42, ctx.currentTime + 0.11);
      gain.gain.setValueAtTime(0.11, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.13);
    } catch {
      // ignore
    }
  }, [muted]);

  const start = (nextBpm = bpm) => {
    setBpm(nextBpm);
    const fresh = generateTrack(nextBpm);
    notesRef.current = fresh;
    scoreRef.current = 0;
    comboRef.current = 0;
    lastBeatRef.current = -1;
    startRef.current = performance.now();
    setNotes(fresh);
    setScore(0);
    setCombo(0);
    setJudgment("READY!");
    setNowMs(0);
    setPhase("playing");
  };

  useEffect(() => {
    if (phase !== "playing") return;
    let raf = 0;
    const beatMs = 60000 / bpm;
    const tick = () => {
      const elapsed = performance.now() - startRef.current;
      setNowMs(elapsed);

      const beatIdx = Math.floor(elapsed / beatMs);
      if (beatIdx !== lastBeatRef.current && elapsed < SONG_LENGTH_MS) {
        lastBeatRef.current = beatIdx;
        playKick();
      }

      let missedAny = false;
      for (const n of notesRef.current) {
        if (!n.hit && !n.missed && elapsed - n.timeMs > 190) {
          n.missed = true;
          comboRef.current = 0;
          missedAny = true;
        }
      }
      if (missedAny) {
        setCombo(0);
        setJudgment("MISS");
        setNotes([...notesRef.current]);
      }

      if (elapsed >= SONG_LENGTH_MS) {
        setPhase("done");
        submitScore(scoreRef.current);
        sfxRef.current.win();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, bpm, playKick, submitScore]);

  const hitLane = useCallback(
    (lane: 0 | 1 | 2 | 3) => {
      if (phase !== "playing") return;
      const elapsed = performance.now() - startRef.current;
      setActiveLane(lane);
      setTimeout(() => setActiveLane((l) => (l === lane ? null : l)), 110);

      let bestNote: Note | null = null;
      let bestDiff = Infinity;
      for (const n of notesRef.current) {
        if (n.lane !== lane || n.hit || n.missed) continue;
        const diff = Math.abs(n.timeMs - elapsed);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestNote = n;
        }
      }

      if (bestNote && bestDiff <= 185) {
        bestNote.hit = true;
        const perfect = bestDiff <= 75;
        comboRef.current += 1;
        const mult = 1 + Math.floor(comboRef.current / 5) * 0.25;
        const gained = Math.round((perfect ? 100 : 60) * mult);
        scoreRef.current += gained;
        setScore(scoreRef.current);
        setCombo(comboRef.current);
        setJudgment(perfect ? "PERFECT! ✨" : "GOOD!");
        setNotes([...notesRef.current]);
        sfxRef.current.coin();
      } else {
        comboRef.current = 0;
        setCombo(0);
        setJudgment("MISS");
        sfxRef.current.hit();
      }
    },
    [phase]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "d") {
        e.preventDefault();
        hitLane(0);
      } else if (k === "arrowdown" || k === "f") {
        e.preventDefault();
        hitLane(1);
      } else if (k === "arrowup" || k === "j") {
        e.preventDefault();
        hitLane(2);
      } else if (k === "arrowright" || k === "k") {
        e.preventDefault();
        hitLane(3);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hitLane]);

  const progress = Math.min(100, (nowMs / SONG_LENGTH_MS) * 100);

  return (
    <GameFrame
      stats={[
        { label: "Score", value: score, highlight: true },
        { label: "Combo", value: combo > 0 ? `${combo}x` : "—" },
        { label: "Tempo", value: `${bpm} BPM` },
      ]}
      best={best}
      onReset={() => start(bpm)}
      resetLabel={phase === "playing" ? "Restart" : "Start Track"}
      muted={muted}
      onToggleMute={toggleMute}
      extraControls={
        <select
          value={bpm}
          onChange={(e) => {
            const val = Number(e.target.value);
            setBpm(val);
            if (phase === "playing") start(val);
          }}
          className="rounded-xl border border-black/[0.08] bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value={95}>Chill (95 BPM)</option>
          <option value={118}>Normal (118 BPM)</option>
          <option value={142}>Hyper (142 BPM)</option>
        </select>
      }
      hint="Inspired by 4-lane rhythm battles: Press D/F/J/K, Arrow keys, or tap the colored lane pads when arrows cross the hit bar!"
    >
      <div className="flex w-full max-w-[420px] flex-col items-center gap-3">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-pink-500 via-cyan-400 to-emerald-400 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Falling Lane Stage */}
        <div className="relative grid h-[380px] w-full grid-cols-4 overflow-hidden rounded-2xl border border-cyan-500/30 bg-slate-950 shadow-xl">
          {[0, 1, 2, 3].map((lane) => (
            <div
              key={lane}
              className={`relative border-r border-white/[0.06] last:border-r-0 ${
                activeLane === lane ? "bg-white/10" : ""
              }`}
            />
          ))}

          {/* Falling Notes */}
          {notes.map((n) => {
            if (n.hit) return null;
            const delta = n.timeMs - nowMs;
            if (delta > TRAVEL_MS || delta < -220) return null;
            const pct = (1 - delta / TRAVEL_MS) * 84;
            const LIcon = LANE_ICONS[n.lane];
            return (
              <div
                key={n.id}
                style={{
                  left: `${n.lane * 25 + 2.5}%`,
                  top: `${pct}%`,
                  width: "20%",
                }}
                className={`absolute flex h-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg ${
                  LANE_COLORS[n.lane]
                } ${n.missed ? "opacity-25" : ""}`}
              >
                <LIcon className="h-6 w-6" />
              </div>
            );
          })}

          {/* Hit Bar Receptors */}
          <div className="pointer-events-none absolute inset-x-0 top-[82%] grid grid-cols-4 border-y-2 border-cyan-400/50 bg-slate-900/40 py-1.5">
            {[0, 1, 2, 3].map((lane) => {
              const LIcon = LANE_ICONS[lane];
              return (
                <div
                  key={lane}
                  className={`mx-auto flex h-10 w-10 items-center justify-center rounded-xl border-2 transition ${
                    activeLane === lane
                      ? "scale-110 border-white bg-white/25 text-white"
                      : "border-white/30 text-white/50"
                  }`}
                >
                  <LIcon className="h-5 w-5" />
                </div>
              );
            })}
          </div>

          {/* Judgment Banner */}
          {phase === "playing" && judgment && (
            <div className="pointer-events-none absolute inset-x-0 top-6 text-center text-sm font-extrabold tracking-widest text-cyan-300 drop-shadow">
              {judgment}
            </div>
          )}

          {phase !== "playing" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/75 p-4 text-center text-white backdrop-blur-sm">
              <h3 className="text-2xl font-extrabold">
                {phase === "idle" ? "Neon Beat Drop" : `Track Complete!`}
              </h3>
              {phase === "done" && (
                <p className="text-lg font-bold text-cyan-300">
                  Final Score: {score}
                </p>
              )}
              <button
                type="button"
                onClick={() => start(bpm)}
                className="rounded-xl bg-gradient-to-r from-pink-500 to-cyan-500 px-6 py-2.5 text-xs font-bold text-white shadow-lg"
              >
                {phase === "idle" ? "Drop the Beat!" : "Play Again"}
              </button>
            </div>
          )}
        </div>

        {/* Click / Touch Lane Pads */}
        <div className="grid w-full grid-cols-4 gap-2">
          {([0, 1, 2, 3] as const).map((lane) => {
            const LIcon = LANE_ICONS[lane];
            return (
              <button
                key={lane}
                type="button"
                onClick={() => hitLane(lane)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl bg-gradient-to-br py-2.5 text-white shadow active:scale-95 ${LANE_COLORS[lane]}`}
              >
                <LIcon className="h-5 w-5" />
                <span className="text-[9px] font-bold opacity-90">
                  {LANE_KEYS[lane]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </GameFrame>
  );
}
