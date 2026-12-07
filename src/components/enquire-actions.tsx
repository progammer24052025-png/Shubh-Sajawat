"use client";

import { useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import type { Availability } from "@/lib/types";
import { cn, sellsRetail, sellsWholesale } from "@/lib/utils";
import { logEnquiry, productMessage, waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";
import { useStore } from "./store-provider";

type Lite = { slug: string; name: string; availability: Availability };

/** Compact buttons for product cards. */
export function QuickEnquire({ product }: { product: Lite }) {
  const { settings, add, items } = useStore();
  const inList = items.some((i) => i.slug === product.slug);
  const mode = sellsRetail(product.availability) ? "retail" : "wholesale";
  return (
    <div className="flex gap-1.5">
      <a
        href={waLink(settings.whatsapp, productMessage(product, 1, mode))}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => logEnquiry({ items: [{ slug: product.slug, name: product.name, qty: 1, mode }], source: "product" })}
        className="btn btn-whatsapp flex-1 px-3 py-2 text-[13px]"
      >
        <WhatsAppIcon className="h-4 w-4" /> Enquire
      </a>
      <button
        type="button"
        onClick={() => add({ slug: product.slug, name: product.name, qty: 1, mode })}
        className={cn("btn btn-outline px-3 py-2 text-[13px]", inList && "border-teal-400 bg-teal-50 text-teal-600")}
        aria-label={inList ? `Add one more ${product.name} to enquiry list` : `Add ${product.name} to enquiry list`}
        title="Add to enquiry list"
      >
        {inList ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      </button>
    </div>
  );
}

/** Full controls for the product page: retail/wholesale switch, quantity, WhatsApp, add to list. */
export function ProductEnquiry({ product, moq }: { product: Lite; moq?: number }) {
  const { settings, add } = useStore();
  const canRetail = sellsRetail(product.availability);
  const canWholesale = sellsWholesale(product.availability);
  const [mode, setMode] = useState<"retail" | "wholesale">(canRetail ? "retail" : "wholesale");
  const minQty = mode === "wholesale" && moq ? moq : 1;
  const [qty, setQty] = useState(minQty);
  const effectiveQty = Math.max(qty, minQty);

  function switchMode(next: "retail" | "wholesale") {
    setMode(next);
    setQty(next === "wholesale" && moq ? moq : 1);
  }

  return (
    <div className="space-y-4">
      {canRetail && canWholesale && (
        <div className="inline-flex rounded-full border border-gold-100 bg-cream-100 p-1" role="radiogroup" aria-label="Buying for">
          {(["retail", "wholesale"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => switchMode(m)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition-colors",
                mode === m ? "bg-maroon-700 text-white shadow-sm" : "text-ink-soft hover:text-maroon-700",
              )}
            >
              {m}
            </button>
          ))}
        </div>
      )}
      {mode === "wholesale" && moq ? (
        <p className="text-sm text-ink-soft">
          Wholesale minimum order: <strong className="text-maroon-800">{moq} pcs</strong>. Bulk rates shared on WhatsApp.
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <span className="label mb-0">Quantity</span>
        <div className="flex items-center rounded-full border border-cream-200 bg-white">
          <button type="button" className="flex h-10 w-10 items-center justify-center text-maroon-700 disabled:opacity-30" onClick={() => setQty(Math.max(minQty, effectiveQty - 1))} disabled={effectiveQty <= minQty} aria-label="Decrease quantity">
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="number"
            inputMode="numeric"
            min={minQty}
            value={effectiveQty}
            onChange={(e) => setQty(Math.max(minQty, Number(e.target.value) || minQty))}
            className="w-14 bg-transparent text-center text-sm font-semibold [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
            aria-label="Quantity"
          />
          <button type="button" className="flex h-10 w-10 items-center justify-center text-maroon-700" onClick={() => setQty(effectiveQty + 1)} aria-label="Increase quantity">
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <a
          href={waLink(settings.whatsapp, productMessage(product, effectiveQty, mode))}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => logEnquiry({ items: [{ slug: product.slug, name: product.name, qty: effectiveQty, mode }], source: "product" })}
          className="btn btn-whatsapp flex-1 py-3.5 text-base"
        >
          <WhatsAppIcon className="h-5 w-5" /> Enquire on WhatsApp
        </a>
        <button type="button" onClick={() => add({ slug: product.slug, name: product.name, qty: effectiveQty, mode })} className="btn btn-outline flex-1 py-3.5 text-base">
          <Plus className="h-5 w-5" /> Add to enquiry list
        </button>
      </div>
    </div>
  );
}
