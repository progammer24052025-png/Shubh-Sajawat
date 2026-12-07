"use client";

import { useState } from "react";
import type { EnquiryRecord } from "@/lib/types";
import { logEnquiry, waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";
import { useStore } from "./store-provider";

export type FormField =
  | { name: string; label: string; type: "text" | "date" | "number" | "tel"; placeholder?: string; required?: boolean; half?: boolean }
  | { name: string; label: string; type: "select"; options: string[]; required?: boolean; half?: boolean }
  | { name: string; label: string; type: "textarea"; placeholder?: string; required?: boolean };

/**
 * A form that does not submit anywhere: it turns the answers into a WhatsApp
 * message to the shop. A copy is logged for Admin → Enquiries when Firebase is on.
 */
export function WhatsAppForm({
  title,
  intro,
  fields,
  source,
  submitLabel = "Send on WhatsApp",
  initial,
}: {
  title: string;
  intro: string;
  fields: FormField[];
  source: EnquiryRecord["source"];
  submitLabel?: string;
  initial?: Record<string, string>;
}) {
  const { settings } = useStore();
  const [values, setValues] = useState<Record<string, string>>(initial ?? {});

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const lines = ["Namaste Shubh Sajawat! 🙏", intro, ""];
    fields.forEach((f) => {
      const v = values[f.name]?.trim();
      if (v) lines.push(`*${f.label}:* ${v}`);
    });
    const message = lines.join("\n");
    logEnquiry({ items: [], source, note: message.slice(0, 500) });
    window.open(waLink(settings.whatsapp, message), "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={onSubmit} className="card p-5 sm:p-7">
      <h2 className="text-2xl font-semibold text-maroon-900">{title}</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {fields.map((f) => {
          const id = `f-${f.name}`;
          const common = {
            id,
            name: f.name,
            required: f.required,
            value: values[f.name] ?? "",
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setValues((v) => ({ ...v, [f.name]: e.target.value })),
            className: "field",
          };
          const span = f.type === "textarea" || !("half" in f && f.half) ? "sm:col-span-2" : "";
          return (
            <div key={f.name} className={span}>
              <label htmlFor={id} className="label">
                {f.label}
                {f.required && <span className="text-rose-500"> *</span>}
              </label>
              {f.type === "textarea" ? (
                <textarea {...common} rows={3} placeholder={f.placeholder} maxLength={500} />
              ) : f.type === "select" ? (
                <select {...common}>
                  <option value="">Select…</option>
                  {f.options.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input {...common} type={f.type} placeholder={f.placeholder} maxLength={120} />
              )}
            </div>
          );
        })}
      </div>
      <button type="submit" className="btn btn-whatsapp mt-6 w-full py-3.5 text-base sm:w-auto">
        <WhatsAppIcon className="h-5 w-5" /> {submitLabel}
      </button>
      <p className="mt-3 text-xs text-ink-soft">Opens WhatsApp with your details filled in. Nothing is sent until you press send there.</p>
    </form>
  );
}
