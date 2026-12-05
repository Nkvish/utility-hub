"use client";

import React, { useState } from "react";
import { jsPDF } from "jspdf";
import { Download } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob } from "@/lib/utils";

export default function SchoolLabelsTool() {
  const { executeWithAuth } = useTrackTool();
  const [mode, setMode] = useState<"labels" | "border">("labels");
  const [studentName, setStudentName] = useState("Riya Sharma");
  const [grade, setGrade] = useState("Class 5 - B");
  const [rollNo, setRollNo] = useState("24");
  const [subject, setSubject] = useState("Science Project");
  const [school, setSchool] = useState("Greenwood Academy");
  const [accentHex, setAccentHex] = useState("#4f46e5");

  const hexToRgb = (hex: string): [number, number, number] => {
    const n = parseInt(hex.replace("#", ""), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };

  const handleExportPdf = async () => {
    await executeWithAuth(
      "school-labels",
      "school",
      () => {
        const doc = new jsPDF({ unit: "mm", format: "a4" });
        const [r, g, b] = hexToRgb(accentHex);

        if (mode === "labels") {
          // 2 columns x 4 rows = 8 notebook labels on A4
          const marginX = 12;
          const marginY = 14;
          const gapX = 8;
          const gapY = 8;
          const cardW = (210 - marginX * 2 - gapX) / 2;
          const cardH = (297 - marginY * 2 - gapY * 3) / 4;

          for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 2; col++) {
              const x = marginX + col * (cardW + gapX);
              const y = marginY + row * (cardH + gapY);

              doc.setDrawColor(r, g, b);
              doc.setLineWidth(0.8);
              doc.roundedRect(x, y, cardW, cardH, 4, 4);

              // Header bar
              doc.setFillColor(r, g, b);
              doc.roundedRect(x + 2, y + 2, cardW - 4, 11, 2, 2, "F");
              doc.setTextColor(255, 255, 255);
              doc.setFontSize(11);
              doc.text(school || "NOTEBOOK LABEL", x + cardW / 2, y + 9, {
                align: "center",
              });

              doc.setTextColor(30, 41, 59);
              doc.setFontSize(10);
              doc.text(`Name: ${studentName}`, x + 6, y + 23);
              doc.text(`Class: ${grade}`, x + 6, y + 32);
              doc.text(`Roll No: ${rollNo}`, x + cardW / 2 + 4, y + 32);
              doc.text(`Subject: ${subject}`, x + 6, y + 41);

              doc.setDrawColor(203, 213, 225);
              doc.setLineWidth(0.25);
              doc.line(x + 6, y + 50, x + cardW - 6, y + 50);
            }
          }
          downloadBlob(doc.output("blob"), `notebook-labels-${studentName}.pdf`);
        } else {
          // A4 Project Cover Border Page
          doc.setDrawColor(r, g, b);
          doc.setLineWidth(1.8);
          doc.rect(12, 12, 186, 273);
          doc.setLineWidth(0.5);
          doc.rect(16, 16, 178, 265);

          // Decorative corners
          doc.setFillColor(r, g, b);
          [
            [12, 12],
            [192, 12],
            [12, 279],
            [192, 279],
          ].forEach(([cx, cy]) => {
            doc.rect(cx, cy, 6, 6, "F");
          });

          doc.setTextColor(r, g, b);
          doc.setFontSize(16);
          doc.text(school.toUpperCase(), 105, 52, { align: "center" });

          doc.setTextColor(15, 23, 42);
          doc.setFontSize(26);
          doc.text(subject || "PROJECT WORK", 105, 115, {
            align: "center",
            maxWidth: 150,
          });

          doc.setDrawColor(r, g, b);
          doc.setLineWidth(0.8);
          doc.line(55, 130, 155, 130);

          doc.setFontSize(13);
          doc.setTextColor(51, 65, 85);
          doc.text(`Submitted by: ${studentName}`, 105, 170, { align: "center" });
          doc.text(`Class / Section: ${grade}`, 105, 182, { align: "center" });
          doc.text(`Roll Number: ${rollNo}`, 105, 194, { align: "center" });

          downloadBlob(doc.output("blob"), `project-cover-${subject}.pdf`);
        }
      },
      { mode }
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-6">
        <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setMode("labels")}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              mode === "labels"
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            8× Notebook Name Labels
          </button>
          <button
            type="button"
            onClick={() => setMode("border")}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              mode === "border"
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            A4 Project Border / Cover
          </button>
        </div>

        <div className="grid gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Student Name</label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Class / Grade</label>
            <input
              type="text"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Roll Number</label>
            <input
              type="text"
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Subject / Project Title
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">School Name</label>
            <input
              type="text"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Border Theme Color</label>
            <input
              type="color"
              value={accentHex}
              onChange={(e) => setAccentHex(e.target.value)}
              className="h-9 w-24 cursor-pointer rounded-lg border border-slate-200"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportPdf}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Download className="h-4 w-4" />
          <span>Download Printable A4 PDF</span>
        </button>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40 lg:col-span-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          {mode === "labels" ? "Single Label Preview (8 per A4)" : "A4 Cover Border Preview"}
        </p>
        {mode === "labels" ? (
          <div
            className="w-full max-w-sm rounded-xl border-2 bg-white p-3 text-slate-800 shadow-sm"
            style={{ borderColor: accentHex }}
          >
            <div
              className="mb-3 rounded-lg py-1.5 text-center text-xs font-bold text-white"
              style={{ backgroundColor: accentHex }}
            >
              {school || "NOTEBOOK LABEL"}
            </div>
            <div className="space-y-1.5 px-2 text-xs">
              <p>
                <strong>Name:</strong> {studentName}
              </p>
              <div className="flex justify-between">
                <span>
                  <strong>Class:</strong> {grade}
                </span>
                <span>
                  <strong>Roll No:</strong> {rollNo}
                </span>
              </div>
              <p>
                <strong>Subject:</strong> {subject}
              </p>
            </div>
          </div>
        ) : (
          <div
            className="flex aspect-[210/297] w-full max-w-[260px] flex-col items-center justify-between border-4 bg-white p-5 text-center text-slate-900 shadow-md"
            style={{ borderColor: accentHex }}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: accentHex }}>
              {school}
            </p>
            <div>
              <p className="text-lg font-extrabold">{subject}</p>
              <div className="mx-auto mt-2 h-0.5 w-20" style={{ backgroundColor: accentHex }} />
            </div>
            <div className="space-y-1 text-[11px] text-slate-600">
              <p>Submitted by: {studentName}</p>
              <p>Class: {grade}</p>
              <p>Roll No: {rollNo}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
