"use client";

import Link from "next/link";
import { useState } from "react";
import { ClipboardList, Minus, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { listMessage, logEnquiry, waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";
import { useStore } from "./store-provider";

export function EnquiryList() {
  const { items, setQty, setMode, remove, clear, settings } = useStore();
  const [note, setNote] = useState("");

  if (!items.length) {
    return (
      <div className="card mx-auto max-w-xl p-10 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-maroon-50 text-maroon-700">
          <ClipboardList className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-2xl font-semibold text-maroon-900">Your list is empty</h2>
        <p className="mt-2 text-sm text-ink-soft">Tap the + button on any product to add it here, then send the whole list on WhatsApp.</p>
        <Link href="/products" className="btn btn-primary mt-6">
          Browse products
        </Link>
      </div>
    );
  }

  const message = listMessage(items, note);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="card divide-y divide-cream-200">
        {items.map((item) => (
          <div key={item.slug} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <Link href={`/products/${item.slug}`} className="block font-semibold text-ink hover:text-maroon-700">
                {item.name}
              </Link>
              <div className="mt-1.5 inline-flex rounded-full border border-cream-200 bg-cream-50 p-0.5 text-xs">
                {(["retail", "wholesale"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(item.slug, m)}
                    className={cn("rounded-full px-2.5 py-1 font-semibold capitalize", item.mode === m ? "bg-maroon-700 text-white shadow-sm" : "text-ink-soft")}
                    aria-pressed={item.mode === m}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-full border border-cream-200 bg-white">
                <button type="button" onClick={() => setQty(item.slug, item.qty - 1)} className="flex h-9 w-9 items-center justify-center text-maroon-700 disabled:opacity-30" disabled={item.qty <= 1} aria-label={`Decrease ${item.name}`}>
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={item.qty}
                  onChange={(e) => setQty(item.slug, Number(e.target.value))}
                  className="w-12 bg-transparent text-center text-sm font-semibold [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
                  aria-label={`Quantity of ${item.name}`}
                />
                <button type="button" onClick={() => setQty(item.slug, item.qty + 1)} className="flex h-9 w-9 items-center justify-center text-maroon-700" aria-label={`Increase ${item.name}`}>
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button type="button" onClick={() => remove(item.slug)} className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-rose-50 hover:text-rose-500" aria-label={`Remove ${item.name}`}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <aside className="card h-fit p-5 lg:sticky lg:top-36">
        <h2 className="text-xl font-semibold text-maroon-900">Send enquiry</h2>
        <p className="mt-1 text-sm text-ink-soft">
          {items.length} {items.length === 1 ? "product" : "products"} · {items.reduce((n, i) => n + i.qty, 0)} pcs
        </p>
        <label className="label mt-5" htmlFor="enquiry-note">
          Anything else? (optional)
        </label>
        <textarea
          id="enquiry-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          maxLength={400}
          className="field"
          placeholder="Function date, colours, delivery area…"
        />
        <a
          href={waLink(settings.whatsapp, message)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => logEnquiry({ items, source: "list", note })}
          className="btn btn-whatsapp mt-4 w-full py-3.5 text-base"
        >
          <WhatsAppIcon className="h-5 w-5" /> Send on WhatsApp
        </a>
        <button type="button" onClick={clear} className="mt-3 w-full text-center text-sm font-medium text-ink-soft hover:text-rose-500">
          Clear list
        </button>
        <p className="mt-4 rounded-xl bg-cream-100 p-3 text-xs leading-relaxed text-ink-soft">
          This opens WhatsApp with your list ready to send to {settings.phone}. Nothing is paid online — we confirm prices and stock first.
        </p>
      </aside>
    </div>
  );
}
