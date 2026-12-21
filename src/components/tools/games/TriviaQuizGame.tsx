"use client";

import React, { useEffect, useMemo, useState } from "react";
import { GameFrame, useGameSound, useHighScore } from "./shared";

interface Question {
  q: string;
  options: [string, string, string, string];
  answer: number;
  topic: "Tech" | "Science" | "World" | "General";
}

const QUESTIONS: Question[] = [
  { q: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"], answer: 1, topic: "Science" },
  { q: "What does HTTP stand for?", options: ["HyperText Transfer Protocol", "High Tech Text Process", "Host Transfer Tool Path", "Hyper Terminal Text Port"], answer: 0, topic: "Tech" },
  { q: "Which ocean is the largest on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: 3, topic: "World" },
  { q: "How many continents are there on Earth?", options: ["5", "6", "7", "8"], answer: 2, topic: "World" },
  { q: "What is the chemical symbol for Gold?", options: ["Gd", "Go", "Au", "Ag"], answer: 2, topic: "Science" },
  { q: "Which company created the TypeScript language?", options: ["Google", "Meta", "Microsoft", "Apple"], answer: 2, topic: "Tech" },
  { q: "What is the capital city of Japan?", options: ["Seoul", "Kyoto", "Osaka", "Tokyo"], answer: 3, topic: "World" },
  { q: "How many bits make one byte?", options: ["4", "8", "16", "32"], answer: 1, topic: "Tech" },
  { q: "Which gas do plants absorb during photosynthesis?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], answer: 2, topic: "Science" },
  { q: "What is the fastest land animal?", options: ["Lion", "Cheetah", "Horse", "Gazelle"], answer: 1, topic: "General" },
  { q: "Which organ pumps blood through the human body?", options: ["Lungs", "Liver", "Heart", "Kidney"], answer: 2, topic: "Science" },
  { q: "In which year was the first iPhone released?", options: ["2005", "2006", "2007", "2008"], answer: 2, topic: "Tech" },
  { q: "Which country is home to the Great Pyramid of Giza?", options: ["Mexico", "Egypt", "Peru", "Greece"], answer: 1, topic: "World" },
  { q: "How many players are on a soccer team on the field?", options: ["9", "10", "11", "12"], answer: 2, topic: "General" },
  { q: "What is the boiling point of water at sea level?", options: ["90°C", "100°C", "110°C", "120°C"], answer: 1, topic: "Science" },
  { q: "What does CSS stand for?", options: ["Creative Style System", "Cascading Style Sheets", "Computer Style Syntax", "Color Sheet Script"], answer: 1, topic: "Tech" },
  { q: "Which river is the longest in South America?", options: ["Nile", "Paraná", "Amazon", "Orinoco"], answer: 2, topic: "World" },
  { q: "What is the hardest naturally occurring substance?", options: ["Quartz", "Steel", "Diamond", "Titanium"], answer: 2, topic: "Science" },
  { q: "Which programming language runs natively in browsers?", options: ["Python", "Rust", "JavaScript", "C++"], answer: 2, topic: "Tech" },
  { q: "How many sides does a hexagon have?", options: ["5", "6", "7", "8"], answer: 1, topic: "General" },
  { q: "What is the currency of the United Kingdom?", options: ["Euro", "Dollar", "Pound Sterling", "Franc"], answer: 2, topic: "World" },
  { q: "Which vitamin is produced when skin is exposed to sunlight?", options: ["Vitamin A", "Vitamin B12", "Vitamin C", "Vitamin D"], answer: 3, topic: "Science" },
  { q: "What does CPU stand for?", options: ["Central Processing Unit", "Computer Power Utility", "Core Program Unit", "Central Pixel Unit"], answer: 0, topic: "Tech" },
  { q: "Which mountain is the tallest above sea level?", options: ["K2", "Mount Everest", "Kilimanjaro", "Denali"], answer: 1, topic: "World" },
  { q: "How many degrees are in a right angle?", options: ["45°", "60°", "90°", "180°"], answer: 2, topic: "General" },
  { q: "What is H2O commonly known as?", options: ["Hydrogen", "Salt", "Water", "Oxygen"], answer: 2, topic: "Science" },
  { q: "Which database uses SQL tables and rows?", options: ["MongoDB", "PostgreSQL", "Redis", "Memcached"], answer: 1, topic: "Tech" },
  { q: "Which continent is the Sahara Desert located in?", options: ["Asia", "Australia", "Africa", "Europe"], answer: 2, topic: "World" },
  { q: "How many minutes are in 2.5 hours?", options: ["120", "135", "150", "165"], answer: 2, topic: "General" },
  { q: "What is the powerhouse of the cell?", options: ["Nucleus", "Ribosome", "Mitochondria", "Membrane"], answer: 2, topic: "Science" },
  { q: "What shortcut usually copies selected text?", options: ["Ctrl+V", "Ctrl+C", "Ctrl+X", "Ctrl+Z"], answer: 1, topic: "Tech" },
  { q: "Which country has the most natural lakes?", options: ["Brazil", "Canada", "India", "Norway"], answer: 1, topic: "World" },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const ROUND_LEN = 10;

export default function TriviaQuizGame() {
  const { best, submitScore } = useHighScore("trivia-quiz");
  const { muted, toggleMute, sfx } = useGameSound();

  const [topic, setTopic] = useState<"All" | Question["topic"]>("All");
  const [deck, setDeck] = useState<Question[]>(() =>
    shuffle(QUESTIONS).slice(0, ROUND_LEN)
  );
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(15);
  const [finished, setFinished] = useState(false);

  const current = deck[idx];

  const startRound = (nextTopic: "All" | Question["topic"] = topic) => {
    setTopic(nextTopic);
    const pool =
      nextTopic === "All"
        ? QUESTIONS
        : QUESTIONS.filter((q) => q.topic === nextTopic);
    setDeck(shuffle(pool).slice(0, Math.min(ROUND_LEN, pool.length)));
    setIdx(0);
    setScore(0);
    setStreak(0);
    setPicked(null);
    setTimeLeft(15);
    setFinished(false);
  };

  useEffect(() => {
    if (finished || picked !== null) return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPicked(-1);
          setStreak(0);
          sfx.fail();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [finished, picked, idx, sfx]);

  const answer = (optionIdx: number) => {
    if (picked !== null || finished || !current) return;
    setPicked(optionIdx);
    if (optionIdx === current.answer) {
      const bonus = timeLeft * 5 + streak * 10;
      const nextScore = score + 100 + bonus;
      setScore(nextScore);
      setStreak((s) => s + 1);
      submitScore(nextScore);
      sfx.coin();
    } else {
      setStreak(0);
      sfx.fail();
    }
  };

  const next = () => {
    if (idx + 1 >= deck.length) {
      setFinished(true);
      sfx.win();
      return;
    }
    setIdx((i) => i + 1);
    setPicked(null);
    setTimeLeft(15);
  };

  const topics = useMemo(
    () => ["All", "Tech", "Science", "World", "General"] as const,
    []
  );

  return (
    <GameFrame
      stats={[
        { label: "Score", value: score, highlight: true },
        { label: "Question", value: `${Math.min(idx + 1, deck.length)}/${deck.length}` },
        { label: "Timer", value: `${timeLeft}s` },
        { label: "Streak", value: streak > 0 ? `${streak}x` : "—" },
      ]}
      best={best}
      onReset={() => startRound(topic)}
      resetLabel="New Round"
      muted={muted}
      onToggleMute={toggleMute}
      extraControls={
        <select
          value={topic}
          onChange={(e) =>
            startRound(e.target.value as "All" | Question["topic"])
          }
          className="rounded-xl border border-black/[0.08] bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 dark:border-cyan-500/25 dark:bg-slate-900 dark:text-slate-200"
        >
          {topics.map((t) => (
            <option key={t} value={t}>
              {t === "All" ? "All Topics" : t}
            </option>
          ))}
        </select>
      }
      hint="Answer fast for a time bonus and build streaks for extra points!"
    >
      <div className="w-full max-w-xl">
        {finished ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-500/30 dark:bg-emerald-950/30">
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Round Complete!
            </h3>
            <p className="mt-2 text-lg font-bold text-emerald-700 dark:text-emerald-300">
              Final Score: {score}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Topic: {topic} • Personal Best: {best}
            </p>
            <button
              type="button"
              onClick={() => startRound(topic)}
              className="mt-5 rounded-xl bg-brand-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950"
            >
              Play Another Round
            </button>
          </div>
        ) : (
          current && (
            <div className="space-y-4">
              {/* Progress Bar */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full transition-all duration-500 ${
                    timeLeft <= 5 ? "bg-rose-500" : "bg-brand-600 dark:bg-cyan-400"
                  }`}
                  style={{ width: `${(timeLeft / 15) * 100}%` }}
                />
              </div>

              <div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm dark:border-cyan-500/20 dark:bg-slate-900">
                <span className="inline-block rounded-full bg-brand-600/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-700 dark:bg-cyan-500/15 dark:text-cyan-300">
                  {current.topic}
                </span>
                <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                  {current.q}
                </h3>

                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {current.options.map((opt, oi) => {
                    let cls =
                      "border-black/[0.08] bg-slate-50 text-slate-800 hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:border-cyan-400";
                    if (picked !== null) {
                      if (oi === current.answer) {
                        cls =
                          "border-emerald-500 bg-emerald-500 text-white shadow-sm";
                      } else if (oi === picked) {
                        cls = "border-rose-500 bg-rose-500 text-white";
                      } else {
                        cls =
                          "border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500";
                      }
                    }
                    return (
                      <button
                        key={oi}
                        type="button"
                        disabled={picked !== null}
                        onClick={() => answer(oi)}
                        className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {picked !== null && (
                  <div className="mt-5 flex items-center justify-between border-t border-black/[0.06] pt-4 dark:border-slate-800">
                    <span
                      className={`text-xs font-bold ${
                        picked === current.answer
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {picked === current.answer
                        ? "Correct! Nice streak bonus."
                        : picked === -1
                        ? "Time's up!"
                        : `Wrong — Answer: ${current.options[current.answer]}`}
                    </span>
                    <button
                      type="button"
                      onClick={next}
                      className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950"
                    >
                      {idx + 1 >= deck.length ? "See Results" : "Next →"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </div>
    </GameFrame>
  );
}
