"use client";

import React, { useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { Copy, Download, Check, Search } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob } from "@/lib/utils";

type ResourceKind = "poem" | "speech" | "story" | "fancydress";

interface StageResource {
  id: string;
  kind: ResourceKind;
  grade: string;
  title: string;
  durationOrLength: string;
  body: string;
  moral?: string;
}

const RESOURCES: StageResource[] = [
  {
    id: "poem-kg-stars",
    kind: "poem",
    grade: "Nursery / KG",
    title: "Little Seed, Big Tree",
    durationOrLength: "8 lines",
    body: `I am a tiny little seed,\nTucked safely in the ground.\nWith morning sun and gentle rain,\nI wake without a sound.\n\nI stretch my arms up to the sky,\nMy leaves begin to grow.\nSoon birds will sing inside my shade,\nAnd watch the cool breeze blow!`,
  },
  {
    id: "poem-g1-kindness",
    kind: "poem",
    grade: "Grade 1–2",
    title: "The Magic of Sharing",
    durationOrLength: "12 lines",
    body: `A smile is bright, a smile is free,\nIt travels fast from you to me.\nWhen crayons break or snacks are few,\nSharing makes the day feel new.\n\nA helping hand, a gentle word,\nIs the sweetest song that's ever heard.\nTogether we learn, together we play,\nKindness lights up every day!`,
  },
  {
    id: "poem-g3-curiosity",
    kind: "poem",
    grade: "Grade 3–5",
    title: "Why Do Questions Fly?",
    durationOrLength: "12 lines",
    body: `Why does the ocean roar and sing?\nHow does a bird know when to wing?\nWhy do the stars blink in the night,\nAnd paint the velvet sky with light?\n\nInside every 'why' and 'how' we ask,\nLives a brave explorer's task.\nRead a book, observe, and see—\nCuriosity holds the future's key!`,
  },
  {
    id: "poem-g6-courage",
    kind: "poem",
    grade: "Grade 6–8",
    title: "Quiet Courage",
    durationOrLength: "12 lines",
    body: `Courage is not always a thunderous roar,\nOr standing victorious on some distant shore.\nIt is opening books when the evening grows late,\nAnd trying again after stumbling at gate.\n\nIt is speaking the truth with a steady, calm voice,\nWhen following crowds seems the easier choice.\nStep by small step, through doubt and through fear,\nThe path you keep walking grows stronger and clear.`,
  },
  {
    id: "speech-env-2min",
    kind: "speech",
    grade: "Grade 3–8",
    title: "Small Habits to Save Our Planet",
    durationOrLength: "2-min (~260 words)",
    body: `Respected Principal, teachers, and my dear friends,\nGood morning! My name is {{STUDENT}} from {{SCHOOL}}, and today I want to share how small everyday habits can protect our Earth.\n\nWe often think saving the planet requires giant inventions. Yet the biggest change begins right inside our classrooms and kitchens. Every time we turn off an unused fan, carry a reusable water bottle, or reuse one-sided paper for rough math work, we reduce waste and save energy.\n\nConsider plastic: a single bottle takes centuries to break down, while carrying our own steel bottle takes seconds of effort. Planting even one sapling a year and caring for it creates shade, cleaner air, and a home for birds.\n\nLet us make a simple three-step promise today: Refuse single-use plastic, Reuse what we already own, and Respect every drop of water. Together, small hands can build a greener, healthier tomorrow.\n\nThank you and have a wonderful day!`,
  },
  {
    id: "speech-time-3min",
    kind: "speech",
    grade: "Grade 5–8",
    title: "The Value of Time & Consistency",
    durationOrLength: "3-min (~380 words)",
    body: `Honorable Principal, respected teachers, and dear classmates,\nA very warm good morning to everyone present here. I am {{STUDENT}} from {{SCHOOL}}, and today I would like to speak on the value of time and daily consistency.\n\nHave you ever noticed that everyone on Earth—whether a student, a scientist, or an athlete—receives the exact same 24 hours every single day? What separates ordinary results from extraordinary achievements is not luck, but how we invest those small blocks of minutes.\n\nImagine reading just fifteen pages of a book every evening. In one month, that becomes 450 pages—nearly two full books! In a year, that tiny fifteen-minute habit equals twenty-four books. The same magic applies to practicing math problems, learning a musical instrument, or improving handwriting.\n\nOf course, we all feel tempted to postpone homework or scroll through screens for "just five more minutes." Yet procrastination silently steals tomorrow's peace. Instead, if we finish our most important task first, play feels happier and rest feels truly earned.\n\nLet us remember: we do not need to be perfect every single day, we only need to show up consistently. Value your minutes, protect your focus, and watch how your small daily efforts turn into proud milestones.\n\nThank you very much for listening!`,
  },
  {
    id: "story-cracked-pot",
    kind: "story",
    grade: "Grade 1–5",
    title: "The Cracked Water Pot",
    durationOrLength: "2-min story",
    body: `A water bearer had two large pots hung on each end of a pole. One pot was perfect and always delivered a full portion of water, while the other pot had a small crack and arrived only half full.\n\nFor two years the cracked pot felt ashamed. One day it apologized to the bearer: "I leak water all along the path because of my flaw."\n\nThe bearer smiled kindly and replied, "Did you notice that flowers only bloom on your side of the trail? I knew about your crack, so I planted flower seeds along your path. Every day, without even knowing it, you watered them and brought beauty to our village."`,
    moral: "Our perceived imperfections can create unexpected beauty when paired with kindness and purpose.",
  },
  {
    id: "story-echo",
    kind: "story",
    grade: "Grade 3–8",
    title: "The Mountain Echo",
    durationOrLength: "2-min story",
    body: `A young boy hiking with his father stumbled and shouted, "Ouch!" To his surprise, the mountain answered back, "Ouch!" Curious, he yelled, "Who are you?" and heard, "Who are you?"\n\nAnnoyed, the boy shouted, "You are silly!" and the valley echoed, "You are silly!"\n\nHis father smiled and called out, "I admire you!" Back came, "I admire you!" Then the father explained: "Life is just like that mountain echo. Whatever words, effort, and kindness you send out into the world will always find their way back to you."`,
    moral: "Life reflects back the attitude and kindness you give to others.",
  },
  {
    id: "fancy-astronaut",
    kind: "fancydress",
    grade: "Nursery – Grade 4",
    title: "Astronaut / Space Explorer",
    durationOrLength: "45-sec stage lines",
    body: `3... 2... 1... Blast off!\nHello everyone! I am Astronaut {{STUDENT}} from {{SCHOOL}}.\nI wear a spacesuit to stay safe among the stars, the Moon, and Mars.\nFrom up in space, Earth looks like a shining blue marble with no borders at all!\nRemember: study science, stay curious, and maybe one day you will walk on Mars too. Thank you!`,
  },
  {
    id: "fancy-tree",
    kind: "fancydress",
    grade: "Nursery – Grade 4",
    title: "Green Tree / Mother Nature",
    durationOrLength: "45-sec stage lines",
    body: `Hello dear friends! I am a Green Tree—your oldest friend on Earth.\nI give you fresh oxygen to breathe, sweet fruits to eat, and cool shade to rest under.\nAll I ask from {{STUDENT}} and all my friends at {{SCHOOL}} is: please don't cut me down, and plant one new sapling on your birthday!\nSave trees, save future. Thank you!`,
  },
  {
    id: "fancy-doctor",
    kind: "fancydress",
    grade: "Nursery – Grade 4",
    title: "Community Doctor",
    durationOrLength: "45-sec stage lines",
    body: `Good morning everyone! I am Dr. {{STUDENT}} with my trusty stethoscope!\nMy job is to keep everyone healthy, strong, and smiling.\nMy three golden prescriptions for {{SCHOOL}} are: eat colorful fruits, wash your hands before meals, and play outside every day!\nStay healthy, stay happy. Thank you!`,
  },
];

export default function StageResourcesTool() {
  const { executeWithAuth } = useTrackTool();
  const [kindFilter, setKindFilter] = useState<ResourceKind | "all">("all");
  const [search, setSearch] = useState("");
  const [studentName, setStudentName] = useState("Aarav");
  const [schoolName, setSchoolName] = useState("Sunrise Public School");
  const [selectedId, setSelectedId] = useState(RESOURCES[4].id);
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RESOURCES.filter((r) => {
      if (kindFilter !== "all" && r.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.grade.toLowerCase().includes(q) ||
        r.body.toLowerCase().includes(q)
      );
    });
  }, [kindFilter, search]);

  const active = RESOURCES.find((r) => r.id === selectedId) ?? filtered[0] ?? RESOURCES[0];

  const personalizedBody = active.body
    .replaceAll("{{STUDENT}}", studentName || "Student")
    .replaceAll("{{SCHOOL}}", schoolName || "our school");

  const handleCopy = async () => {
    await executeWithAuth("stage-resources", "school", async () => {
      const full = active.moral
        ? `${active.title}\n\n${personalizedBody}\n\nMoral: ${active.moral}`
        : `${active.title}\n\n${personalizedBody}`;
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  const handleExportPdf = async () => {
    await executeWithAuth(
      "stage-resources",
      "school",
      () => {
        const doc = new jsPDF({ unit: "mm", format: "a4" });
        doc.setFontSize(18);
        doc.text(active.title, 20, 24);
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`${active.grade} • ${active.durationOrLength}`, 20, 31);

        doc.setTextColor(20);
        doc.setFontSize(12);
        const lines = doc.splitTextToSize(personalizedBody, 170);
        doc.text(lines, 20, 44);

        if (active.moral) {
          const yEnd = 44 + lines.length * 6 + 10;
          doc.setFont("helvetica", "bold");
          doc.text(`Moral: ${active.moral}`, 20, Math.min(275, yEnd), {
            maxWidth: 170,
          });
        }

        downloadBlob(doc.output("blob"), `${active.id}.pdf`);
      },
      { resourceId: active.id, kind: active.kind }
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by topic, grade, or keyword..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <input
          type="text"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          placeholder="Student Name"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        />
        <input
          type="text"
          value={schoolName}
          onChange={(e) => setSchoolName(e.target.value)}
          placeholder="School Name"
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "All Resources"],
            ["poem", "Poems"],
            ["speech", "2–3 Min Speeches"],
            ["story", "Moral Stories"],
            ["fancydress", "Fancy Dress Dialogues"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setKindFilter(id)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              kindFilter === id
                ? "bg-brand-600 text-white"
                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`w-full rounded-xl border p-3.5 text-left transition ${
                active.id === item.id
                  ? "border-brand-500 bg-brand-50/70 dark:border-brand-600 dark:bg-brand-950/40"
                  : "border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                <span className="uppercase">{item.kind}</span>
                <span>{item.grade}</span>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                {item.title}
              </p>
              <p className="text-xs text-slate-500">{item.durationOrLength}</p>
            </button>
          ))}
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40 lg:col-span-7">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  {active.grade} • {active.durationOrLength}
                </span>
                <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {active.title}
                </h2>
              </div>
            </div>

            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {personalizedBody}
            </pre>

            {active.moral && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200">
                <strong>Moral:</strong> {active.moral}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? "Copied Script" : "Copy Script"}</span>
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
            >
              <Download className="h-4 w-4" />
              <span>Download Print-Ready PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
