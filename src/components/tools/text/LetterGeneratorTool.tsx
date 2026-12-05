"use client";

import React, { useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { Copy, Download, Check } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob } from "@/lib/utils";

type LetterTemplate = "leave" | "resignation" | "bonafide" | "biodata";

export default function LetterGeneratorTool() {
  const { executeWithAuth } = useTrackTool();
  const [template, setTemplate] = useState<LetterTemplate>("leave");
  const [senderName, setSenderName] = useState("Ananya Verma");
  const [senderRole, setSenderRole] = useState("Software Engineer / Grade 10 Student");
  const [recipientName, setRecipientName] = useState("The HR Manager / Principal");
  const [orgName, setOrgName] = useState("Apex Solutions / Sunrise Academy");
  const [dateStr, setDateStr] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [extraDetail, setExtraDetail] = useState("2 days (Dec 10 – Dec 11)");
  const [reason, setReason] = useState("attending an urgent family commitment");
  const [skillsOrContact, setSkillsOrContact] = useState(
    "Phone: +1 555 234 5678 | Email: ananya@example.com | Skills: TypeScript, Communication, Project Management"
  );
  const [copied, setCopied] = useState(false);

  const generatedText = useMemo(() => {
    if (template === "leave") {
      return `${dateStr}\n\nTo,\n${recipientName}\n${orgName}\n\nSubject: Application for Leave (${extraDetail})\n\nRespected Sir/Madam,\n\nI am writing to formally request leave for ${extraDetail} due to ${reason}. I will ensure all pending tasks or coursework are caught up promptly upon my return.\n\nKindly grant me permission for the requested absence.\n\nThank you for your understanding.\n\nSincerely,\n${senderName}\n${senderRole}`;
    }
    if (template === "resignation") {
      return `${dateStr}\n\nTo,\n${recipientName}\n${orgName}\n\nSubject: Resignation from the position of ${senderRole}\n\nDear ${recipientName},\n\nPlease accept this letter as formal notification that I am resigning from my role as ${senderRole} at ${orgName}, with my final working day being ${extraDetail}.\n\nI am grateful for the opportunities and support I received during my time here. I will ensure a smooth handover of my responsibilities during the notice period.\n\nWishing the team continued success.\n\nSincerely,\n${senderName}`;
    }
    if (template === "bonafide") {
      return `${dateStr}\n\nTo,\n${recipientName}\n${orgName}\n\nSubject: Request for Bonafide Certificate\n\nRespected Sir/Madam,\n\nI am ${senderName} (${senderRole}) at ${orgName}. I kindly request you to issue a Bonafide Certificate for the purpose of ${reason} (${extraDetail}).\n\nI would be very grateful for your prompt assistance.\n\nYours faithfully,\n${senderName}\n${senderRole}`;
    }
    return `CURRICULUM VITAE / BIODATA\n====================================\n\nName: ${senderName}\nHeadline / Role: ${senderRole}\nOrganization / Institution: ${orgName}\nDate: ${dateStr}\n\nCONTACT & KEY DETAILS\n${skillsOrContact}\n\nPROFILE SUMMARY\nDedicated and detail-oriented individual seeking opportunities in ${reason}. Strong track record of reliability, teamwork, and timely execution.\n\nHIGHLIGHTS / QUALIFICATIONS\n• ${extraDetail}\n• Strong verbal & written communication\n• Proven problem-solving mindset`;
  }, [
    template,
    dateStr,
    recipientName,
    orgName,
    extraDetail,
    reason,
    senderName,
    senderRole,
    skillsOrContact,
  ]);

  const handleCopy = async () => {
    await executeWithAuth("letter-generator", "text", async () => {
      await navigator.clipboard.writeText(generatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  const handleExportPdf = async () => {
    await executeWithAuth(
      "letter-generator",
      "text",
      () => {
        const doc = new jsPDF({ unit: "mm", format: "a4" });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11.5);
        const lines = doc.splitTextToSize(generatedText, 170);
        doc.text(lines, 20, 25);
        downloadBlob(doc.output("blob"), `${template}-${senderName}.pdf`);
      },
      { template }
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-6">
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["leave", "Leave Application"],
              ["resignation", "Resignation Letter"],
              ["bonafide", "Bonafide Request"],
              ["biodata", "Simple Biodata"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTemplate(id)}
              className={`rounded-xl py-2.5 text-xs font-semibold transition ${
                template === id
                  ? "bg-brand-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Your Name</label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Your Role / Class
            </label>
            <input
              type="text"
              value={senderRole}
              onChange={(e) => setSenderRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Recipient Title / Name
            </label>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Company / School
            </label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Date</label>
            <input
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              {template === "resignation"
                ? "Last Working Day"
                : template === "biodata"
                ? "Degree / Experience"
                : "Duration / Reference"}
            </label>
            <input
              type="text"
              value={extraDetail}
              onChange={(e) => setExtraDetail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">
              {template === "biodata" ? "Target Field / Goal" : "Reason / Purpose"}
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          {template === "biodata" && (
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">
                Contact & Key Skills
              </label>
              <textarea
                rows={2}
                value={skillsOrContact}
                onChange={(e) => setSkillsOrContact(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40 lg:col-span-6">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200">
          {generatedText}
        </pre>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? "Copied!" : "Copy Text"}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            <Download className="h-4 w-4" />
            <span>Download A4 PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
