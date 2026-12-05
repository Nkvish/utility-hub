"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, Square, Mic, MicOff, Copy, Download, Check } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadText } from "@/lib/utils";

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionResultEvent {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

export default function SpeechStudioTool() {
  const { executeWithAuth } = useTrackTool();
  const [tab, setTab] = useState<"tts" | "stt">("tts");

  // TTS state
  const [ttsText, setTtsText] = useState(
    "Welcome to UtilityHub! Everything runs privately inside your browser."
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);

  // STT state
  const [transcript, setTranscript] = useState("");
  const [sttLang, setSttLang] = useState("en-US");
  const [listening, setListening] = useState(false);
  const [sttError, setSttError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0 && !selectedVoice) {
        setSelectedVoice(list[0].name);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [selectedVoice]);

  const handleSpeak = async () => {
    if (!ttsText.trim()) return;
    await executeWithAuth(
      "speech-studio",
      "media",
      () => {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(ttsText);
        const v = voices.find((item) => item.name === selectedVoice);
        if (v) utter.voice = v;
        utter.rate = rate;
        utter.pitch = pitch;
        utter.onend = () => setSpeaking(false);
        utter.onerror = () => setSpeaking(false);
        setSpeaking(true);
        window.speechSynthesis.speak(utter);
      },
      { mode: "tts", length: ttsText.length }
    );
  };

  const handleStopSpeak = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const toggleListening = async () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    await executeWithAuth(
      "speech-studio",
      "media",
      () => {
        setSttError(null);
        const w = window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionInstance;
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        };
        const SpeechRec = w.SpeechRecognition ?? w.webkitSpeechRecognition;
        if (!SpeechRec) {
          setSttError(
            "Web Speech Recognition is not supported in this browser. Try Chrome or Edge."
          );
          return;
        }
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = sttLang;
        rec.onresult = (event) => {
          let finalChunk = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalChunk += event.results[i][0].transcript + " ";
            }
          }
          if (finalChunk) {
            setTranscript((prev) => (prev + finalChunk).trimStart());
          }
        };
        rec.onerror = (ev) => {
          setSttError(`Microphone error: ${ev.error}`);
          setListening(false);
        };
        rec.onend = () => setListening(false);
        recognitionRef.current = rec;
        rec.start();
        setListening(true);
      },
      { mode: "stt", lang: sttLang }
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid max-w-md grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => setTab("tts")}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            tab === "tts"
              ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          Text-to-Speech (Read Aloud)
        </button>
        <button
          type="button"
          onClick={() => setTab("stt")}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            tab === "stt"
              ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          Voice-to-Text (Dictation)
        </button>
      </div>

      {tab === "tts" ? (
        <div className="space-y-4">
          <textarea
            rows={6}
            value={ttsText}
            onChange={(e) => setTtsText(e.target.value)}
            placeholder="Paste or type text to read aloud..."
            className="w-full rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-700 dark:bg-slate-800"
          />

          <div className="grid gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Voice</label>
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                {voices.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs font-semibold">
                <span>Speed</span>
                <span>{rate.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs font-semibold">
                <span>Pitch</span>
                <span>{pitch.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={pitch}
                onChange={(e) => setPitch(Number(e.target.value))}
                className="w-full accent-brand-600"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleSpeak}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              <Volume2 className="h-4 w-4" />
              <span>{speaking ? "Restart Speaking" : "Speak Text"}</span>
            </button>
            {speaking && (
              <button
                type="button"
                onClick={handleStopSpeak}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:border-slate-700"
              >
                <Square className="h-4 w-4" />
                <span>Stop</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <select
                value={sttLang}
                onChange={(e) => setSttLang(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="en-US">English (US)</option>
                <option value="en-GB">English (UK)</option>
                <option value="en-IN">English (India)</option>
                <option value="es-ES">Spanish</option>
                <option value="fr-FR">French</option>
                <option value="hi-IN">Hindi</option>
              </select>

              <button
                type="button"
                onClick={toggleListening}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white transition ${
                  listening
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-brand-600 hover:bg-brand-700"
                }`}
              >
                {listening ? (
                  <>
                    <MicOff className="h-4 w-4" />
                    <span>Stop Dictation</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" />
                    <span>Start Dictation</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={!transcript}
                onClick={async () => {
                  await navigator.clipboard.writeText(transcript);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold disabled:opacity-40 dark:border-slate-700"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>Copy</span>
              </button>
              <button
                type="button"
                disabled={!transcript}
                onClick={() => downloadText(transcript, "voice-transcript.txt")}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold disabled:opacity-40 dark:border-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span>.TXT</span>
              </button>
            </div>
          </div>

          {sttError && (
            <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {sttError}
            </p>
          )}

          <textarea
            rows={8}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Click 'Start Dictation' and speak into your microphone..."
            className="w-full rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      )}
    </div>
  );
}
