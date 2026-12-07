"use client";

import React, { useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import { Plus, Trash2, Download, Receipt } from "lucide-react";
import { useTrackTool } from "@/hooks/useTrackTool";
import { downloadBlob } from "@/lib/utils";

interface LineItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export default function InvoiceGeneratorTool() {
  const { executeWithAuth } = useTrackTool();
  const [businessName, setBusinessName] = useState("Apex Digital Studio");
  const [businessInfo, setBusinessInfo] = useState(
    "123 Market St, Suite 400\nhello@apexstudio.com"
  );
  const [clientName, setClientName] = useState("Acme Corporation");
  const [clientInfo, setClientInfo] = useState("billing@acme.com");
  const [invoiceNo, setInvoiceNo] = useState("INV-2026-001");
  const [issueDate, setIssueDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });
  const [currency, setCurrency] = useState("$");
  const [taxRate, setTaxRate] = useState(10);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [notes, setNotes] = useState(
    "Thank you for your business! Payment is due within 14 days."
  );

  const [items, setItems] = useState<LineItem[]>([
    { id: "1", description: "Website UI/UX Design", qty: 1, unitPrice: 850 },
    { id: "2", description: "Frontend Optimization", qty: 5, unitPrice: 95 },
  ]);

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const tax = afterDiscount * (taxRate / 100);
    const grandTotal = afterDiscount + tax;
    return { subtotal, tax, grandTotal };
  }, [items, discountAmount, taxRate]);

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleDownloadPdf = async () => {
    await executeWithAuth(
      "invoice-generator",
      "finance",
      () => {
        const doc = new jsPDF({ unit: "mm", format: "a4" });
        const pageW = 210;

        // Header Accent
        doc.setFillColor(79, 70, 229);
        doc.rect(0, 0, pageW, 28, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont("helvetica", "bold");
        doc.text("INVOICE", 18, 18);
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`#${invoiceNo}`, pageW - 18, 18, { align: "right" });

        // Business & Client info
        doc.setTextColor(15, 23, 42);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text(businessName, 18, 42);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(71, 85, 105);
        doc.text(doc.splitTextToSize(businessInfo, 80), 18, 48);

        doc.setTextColor(15, 23, 42);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.text("BILL TO:", 120, 42);
        doc.setFontSize(11);
        doc.text(clientName, 120, 48);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(71, 85, 105);
        doc.text(doc.splitTextToSize(clientInfo, 72), 120, 54);

        // Dates
        doc.setTextColor(51, 65, 85);
        doc.setFontSize(9.5);
        doc.text(`Issue Date: ${issueDate}`, 18, 72);
        doc.text(`Due Date: ${dueDate}`, 75, 72);

        // Table Header
        let y = 84;
        doc.setFillColor(241, 245, 249);
        doc.rect(18, y, 174, 9, "F");
        doc.setTextColor(15, 23, 42);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.text("DESCRIPTION", 22, y + 6);
        doc.text("QTY", 125, y + 6, { align: "right" });
        doc.text("UNIT PRICE", 155, y + 6, { align: "right" });
        doc.text("AMOUNT", 188, y + 6, { align: "right" });

        y += 14;
        doc.setFont("helvetica", "normal");
        for (const item of items) {
          const lineAmt = item.qty * item.unitPrice;
          doc.setTextColor(30, 41, 59);
          doc.text(item.description || "Item", 22, y, { maxWidth: 90 });
          doc.text(String(item.qty), 125, y, { align: "right" });
          doc.text(`${currency}${item.unitPrice.toFixed(2)}`, 155, y, {
            align: "right",
          });
          doc.text(`${currency}${lineAmt.toFixed(2)}`, 188, y, {
            align: "right",
          });
          doc.setDrawColor(226, 232, 240);
          doc.line(18, y + 3.5, 192, y + 3.5);
          y += 10;
        }

        // Totals
        y += 6;
        doc.setFontSize(10);
        doc.text("Subtotal:", 148, y, { align: "right" });
        doc.text(`${currency}${totals.subtotal.toFixed(2)}`, 188, y, {
          align: "right",
        });

        if (discountAmount > 0) {
          y += 7;
          doc.text("Discount:", 148, y, { align: "right" });
          doc.text(`-${currency}${discountAmount.toFixed(2)}`, 188, y, {
            align: "right",
          });
        }

        y += 7;
        doc.text(`Tax (${taxRate}%):`, 148, y, { align: "right" });
        doc.text(`${currency}${totals.tax.toFixed(2)}`, 188, y, {
          align: "right",
        });

        y += 9;
        doc.setFillColor(79, 70, 229);
        doc.rect(122, y - 6, 70, 10, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.text("TOTAL:", 148, y + 0.5, { align: "right" });
        doc.text(`${currency}${totals.grandTotal.toFixed(2)}`, 188, y + 0.5, {
          align: "right",
        });

        if (notes.trim()) {
          doc.setTextColor(100, 116, 139);
          doc.setFont("helvetica", "normal");
          doc.setFontSize(9);
          doc.text("Notes:", 18, 255);
          doc.text(doc.splitTextToSize(notes, 174), 18, 261);
        }

        downloadBlob(doc.output("blob"), `invoice-${invoiceNo}.pdf`);
      },
      { invoiceNo, itemCount: items.length }
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-semibold">Invoice #</label>
          <input
            type="text"
            value={invoiceNo}
            onChange={(e) => setInvoiceNo(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="$">$ USD</option>
            <option value="€">€ EUR</option>
            <option value="£">£ GBP</option>
            <option value="₹">₹ INR</option>
            <option value="SAR ">SAR</option>
            <option value="AED ">AED</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Issue Date</label>
          <input
            type="date"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Due Date</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            From (Your Business)
          </p>
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Your Business Name"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-800"
          />
          <textarea
            rows={2}
            value={businessInfo}
            onChange={(e) => setBusinessInfo(e.target.value)}
            placeholder="Address, Email, Tax ID"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
        </div>

        <div className="space-y-2 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Bill To (Client)
          </p>
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Client Name"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-800"
          />
          <textarea
            rows={2}
            value={clientInfo}
            onChange={(e) => setClientInfo(e.target.value)}
            placeholder="Client Email / Address"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
      </div>

      {/* Line Items */}
      <div className="space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Receipt className="h-4 w-4" /> Line Items
          </h3>
          <button
            type="button"
            onClick={() =>
              setItems([
                ...items,
                {
                  id: crypto.randomUUID(),
                  description: "New Service / Product",
                  qty: 1,
                  unitPrice: 100,
                },
              ])
            }
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
          >
            <Plus className="h-3.5 w-3.5" /> Add Item
          </button>
        </div>

        {items.map((item) => (
          <div key={item.id} className="grid items-center gap-2 sm:grid-cols-12">
            <input
              type="text"
              value={item.description}
              onChange={(e) =>
                updateItem(item.id, { description: e.target.value })
              }
              placeholder="Item description"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-6 dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              min={1}
              value={item.qty}
              onChange={(e) =>
                updateItem(item.id, { qty: Math.max(1, Number(e.target.value)) })
              }
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              min={0}
              step={0.01}
              value={item.unitPrice}
              onChange={(e) =>
                updateItem(item.id, { unitPrice: Number(e.target.value) })
              }
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-800"
            />
            <div className="flex items-center justify-between text-sm font-semibold sm:col-span-2">
              <span>
                {currency}
                {(item.qty * item.unitPrice).toFixed(2)}
              </span>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => setItems(items.filter((i) => i.id !== item.id))}
                  className="rounded-lg p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-12">
        <div className="space-y-2 sm:col-span-7">
          <label className="block text-xs font-semibold">Payment Notes</label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm sm:col-span-5 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Discount ({currency})
              </label>
              <input
                type="number"
                min={0}
                value={discountAmount}
                onChange={(e) => setDiscountAmount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Tax (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>
          <div className="space-y-1 border-t border-slate-200 pt-2 text-xs dark:border-slate-700">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>
                {currency}
                {totals.subtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Tax ({taxRate}%)</span>
              <span>
                {currency}
                {totals.tax.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-brand-600 dark:text-brand-400">
              <span>Total Due</span>
              <span>
                {currency}
                {totals.grandTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDownloadPdf}
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        <Download className="h-4 w-4" />
        <span>Generate & Download Invoice PDF</span>
      </button>
    </div>
  );
}
