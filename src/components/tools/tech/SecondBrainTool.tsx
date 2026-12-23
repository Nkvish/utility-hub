"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Plus, Search, Pin, Trash2, Download } from "lucide-react";

const SAVE_KEY = "utilityhub_second_brain_v1";

interface Note {
  id: string;
  title: string;
  body: string;
  tag: string;
  pinned: boolean;
  updatedAt: string;
}

const DEFAULTS: Note[] = [
  {
    id: "n1",
    title: "Welcome to Second Brain",
    body: "Capture quick ideas, links, prompts, and meeting notes here. Everything stays 100% locally in your browser.",
    tag: "idea",
    pinned: true,
    updatedAt: new Date().toISOString(),
  },
];

export default function SecondBrainTool() {
  const [notes, setNotes] = useState<Note[]>(DEFAULTS);
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState("idea");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Note[];
        if (Array.isArray(parsed)) setNotes(parsed);
      }
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes, loaded]);

  const addNote = () => {
    if (!title.trim() && !body.trim()) return;
    const item: Note = {
      id: String(Date.now()),
      title: title.trim() || "Untitled Note",
      body: body.trim(),
      tag: tag.trim() || "note",
      pinned: false,
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [item, ...prev]);
    setTitle("");
    setBody("");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = notes.filter(
      (n) =>
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q) ||
        n.tag.toLowerCase().includes(q)
    );
    return [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notes, query]);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(notes, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "second-brain-notes.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-5">
      {/* Quick Capture */}
      <div className="space-y-2.5 rounded-2xl border border-black/[0.06] bg-slate-50/80 p-4 dark:border-cyan-500/20 dark:bg-slate-950/50">
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            className="flex-1 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900"
          />
          <input
            type="text"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="tag"
            className="w-28 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder="Dump your idea, snippet, link, or reminder..."
          className="w-full rounded-xl border border-black/[0.08] bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
        <div className="flex justify-end">
          <button
            type="button"
            onClick={addNote}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 dark:bg-cyan-500 dark:text-slate-950"
          >
            <Plus className="h-4 w-4" /> Save Note
          </button>
        </div>
      </div>

      {/* Instant Search */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Instant search notes or tags..."
            className="w-full rounded-xl border border-black/[0.08] bg-white py-2 pl-9 pr-3 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <button
          type="button"
          onClick={exportJson}
          className="inline-flex items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
        >
          <Download className="h-3.5 w-3.5" /> Backup JSON
        </button>
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {filtered.map((n) => (
          <div
            key={n.id}
            className={`rounded-2xl border p-4 ${
              n.pinned
                ? "border-amber-300 bg-amber-50/40 dark:border-amber-500/40 dark:bg-amber-950/20"
                : "border-black/[0.06] bg-white dark:border-slate-800 dark:bg-slate-900"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {n.title}
                </h3>
                <span className="mt-0.5 inline-block rounded-full bg-brand-600/10 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-cyan-500/15 dark:text-cyan-300">
                  #{n.tag}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setNotes((prev) =>
                      prev.map((item) =>
                        item.id === n.id
                          ? { ...item, pinned: !item.pinned }
                          : item
                      )
                    )
                  }
                  className={`rounded-lg p-1 ${
                    n.pinned ? "text-amber-500" : "text-slate-400 hover:text-amber-500"
                  }`}
                  aria-label="Pin note"
                >
                  <Pin className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNotes((prev) => prev.filter((item) => item.id !== n.id))
                  }
                  className="rounded-lg p-1 text-slate-400 hover:text-rose-500"
                  aria-label="Delete note"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {n.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
