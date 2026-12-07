"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadDataUrl, downloadText } from "@/lib/utils";

type QrMode = "url" | "wifi" | "vcard" | "upi";

export default function QrGeneratorTool() {
  const { executeWithAuth } = useTrackTool();
  const [mode, setMode] = useState<QrMode>("url");
  const [urlText, setUrlText] = useState("https://example.com");

  // Wi-Fi fields
  const [ssid, setSsid] = useState("HomeWiFi");
  const [wifiPass, setWifiPass] = useState("password123");
  const [encryption, setEncryption] = useState<"WPA" | "WEP" | "nopass">("WPA");

  // vCard fields
  const [fullName, setFullName] = useState("Jane Doe");
  const [phone, setPhone] = useState("+1 555 010 9988");
  const [email, setEmail] = useState("jane@example.com");
  const [org, setOrg] = useState("UtilityHub");

  // UPI Payment fields
  const [upiId, setUpiId] = useState("merchant@upi");
  const [upiPayee, setUpiPayee] = useState("UtilityHub Store");
  const [upiAmount, setUpiAmount] = useState("100");
  const [upiNote, setUpiNote] = useState("Order payment");

  // Styling
  const [fgColor, setFgColor] = useState("#0f172a");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [size, setSize] = useState(320);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const payload = (() => {
    if (mode === "url") return urlText || " ";
    if (mode === "wifi") {
      return `WIFI:T:${encryption};S:${ssid};P:${
        encryption === "nopass" ? "" : wifiPass
      };;`;
    }
    if (mode === "upi") {
      const params = new URLSearchParams({
        pa: upiId.trim(),
        pn: upiPayee.trim(),
        cu: "INR",
      });
      if (upiAmount.trim()) params.set("am", upiAmount.trim());
      if (upiNote.trim()) params.set("tn", upiNote.trim());
      return `upi://pay?${params.toString()}`;
    }
    return [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${fullName}`,
      `ORG:${org}`,
      `TEL:${phone}`,
      `EMAIL:${email}`,
      "END:VCARD",
    ].join("\n");
  })();

  useEffect(() => {
    QRCode.toDataURL(payload, {
      width: 300,
      margin: 2,
      color: { dark: fgColor, light: bgColor },
      errorCorrectionLevel: "M",
    })
      .then(setPreviewUrl)
      .catch(() => {});
  }, [payload, fgColor, bgColor]);

  const handleDownloadPng = async () => {
    await executeWithAuth(
      "qr-generator",
      "image",
      async () => {
        const dataUrl = await QRCode.toDataURL(payload, {
          width: size,
          margin: 2,
          color: { dark: fgColor, light: bgColor },
          errorCorrectionLevel: "M",
        });
        downloadDataUrl(dataUrl, `qr-${mode}.png`);
      },
      { mode, format: "png", size }
    );
  };

  const handleDownloadSvg = async () => {
    await executeWithAuth(
      "qr-generator",
      "image",
      async () => {
        const svg = await QRCode.toString(payload, {
          type: "svg",
          width: size,
          margin: 2,
          color: { dark: fgColor, light: bgColor },
        });
        downloadText(svg, `qr-${mode}.svg`, "image/svg+xml");
      },
      { mode, format: "svg", size }
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-7">
        <div className="grid grid-cols-4 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {(
            [
              ["url", "URL / Text"],
              ["wifi", "Wi-Fi"],
              ["vcard", "vCard"],
              ["upi", "UPI Pay"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                mode === id
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "url" && (
          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              URL or Plain Text
            </label>
            <textarea
              rows={3}
              value={urlText}
              onChange={(e) => setUrlText(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        )}

        {mode === "wifi" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">
                Network Name (SSID)
              </label>
              <input
                type="text"
                value={ssid}
                onChange={(e) => setSsid(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Security
              </label>
              <select
                value={encryption}
                onChange={(e) =>
                  setEncryption(e.target.value as "WPA" | "WEP" | "nopass")
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Open (No Password)</option>
              </select>
            </div>
            {encryption !== "nopass" && (
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Password
                </label>
                <input
                  type="text"
                  value={wifiPass}
                  onChange={(e) => setWifiPass(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            )}
          </div>
        )}

        {mode === "vcard" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Organization</label>
              <input
                type="text"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>
        )}

        {mode === "upi" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">UPI ID (VPA)</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="name@okicici"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Payee Name</label>
              <input
                type="text"
                value={upiPayee}
                onChange={(e) => setUpiPayee(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Amount (INR, optional)</label>
              <input
                type="number"
                min={0}
                value={upiAmount}
                onChange={(e) => setUpiAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Transaction Note</label>
              <input
                type="text"
                value={upiNote}
                onChange={(e) => setUpiNote(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>
        )}

        <div className="grid gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Foreground</label>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="h-9 w-full cursor-pointer rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Background</label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="h-9 w-full cursor-pointer rounded-lg border border-slate-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              Export Size ({size}px)
            </label>
            <select
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <option value={256}>256 × 256</option>
              <option value={512}>512 × 512</option>
              <option value={1024}>1024 × 1024</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40 lg:col-span-5">
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Generated QR Code"
            className="h-56 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
          />
        )}
        <div className="flex w-full gap-3">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            <Download className="h-4 w-4" />
            <span>PNG</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <Download className="h-4 w-4" />
            <span>SVG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
