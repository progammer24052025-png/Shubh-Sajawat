"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminTitle } from "@/components/admin/admin-shell";
import { ImageField } from "@/components/admin/image-field";
import { DEFAULT_SETTINGS } from "@/lib/config";
import { clean, readNode, refreshSite, writeNode } from "@/lib/firebase";
import { SEED_PACKAGES } from "@/lib/seed";
import type { EventPackage, StoreSettings } from "@/lib/types";

type TextKey = Exclude<keyof StoreSettings, "heroImage">;

const SECTIONS: { title: string; fields: { key: TextKey; label: string; long?: boolean; hint?: string }[] }[] = [
  {
    title: "Home page banner",
    fields: [
      { key: "announcement", label: "Announcement bar (top of every page)", hint: "Change it for each festival, e.g. “Diwali stock is in!”" },
      { key: "heroEyebrow", label: "Small heading above the title" },
      { key: "heroTitle", label: "Main title", hint: "The last word is shown in the script font." },
      { key: "heroSubtitle", label: "Subtitle", long: true },
    ],
  },
  {
    title: "Store details",
    fields: [
      { key: "phone", label: "Phone (shown on site)" },
      { key: "whatsapp", label: "WhatsApp number (digits with country code)", hint: "e.g. 919054095859" },
      { key: "addressLine1", label: "Address line 1" },
      { key: "addressLine2", label: "Address line 2" },
      { key: "city", label: "City, State" },
      { key: "pincode", label: "PIN code" },
      { key: "hours", label: "Opening hours" },
      { key: "instagram", label: "Instagram link" },
      { key: "deliveryNote", label: "Delivery note (shown on product pages)", long: true },
    ],
  },
];

export default function AdminSettings() {
  const [s, setS] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [packages, setPackages] = useState<EventPackage[]>(SEED_PACKAGES);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      const [settings, pkgs] = await Promise.all([readNode<Partial<StoreSettings>>("settings"), readNode<Record<string, EventPackage>>("packages")]);
      setS({ ...DEFAULT_SETTINGS, ...(settings ?? {}) });
      if (pkgs && Object.keys(pkgs).length) setPackages(Object.values(pkgs).map((p) => ({ ...p, includes: p.includes ?? [] })));
      setLoaded(true);
    })();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const whatsapp = s.whatsapp.replace(/\D/g, "");
      if (whatsapp.length < 10) throw new Error("WhatsApp number looks wrong — use digits with country code, e.g. 919054095859.");
      await writeNode("settings", clean({ ...s, whatsapp, heroImage: s.heroImage || undefined }));
      const pk: Record<string, EventPackage> = {};
      packages.forEach((p, i) => {
        const id = p.id || `pkg-${Date.now()}-${i}`;
        pk[id] = { ...p, id, includes: p.includes.map((x) => x.trim()).filter(Boolean), priceFrom: p.priceFrom && p.priceFrom > 0 ? p.priceFrom : undefined };
      });
      await writeNode("packages", clean(pk));
      await refreshSite();
      setMsg("Saved. The website updates within a minute.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  const updatePkg = (i: number, patch: Partial<EventPackage>) => setPackages((list) => list.map((p, k) => (k === i ? { ...p, ...patch } : p)));

  if (!loaded) return <p className="text-sm text-ink-soft">Loading…</p>;

  return (
    <form onSubmit={save}>
      <AdminTitle title="Settings" subtitle="Store details, home-page banner and event packages.">
        <button disabled={busy} className="btn btn-primary disabled:opacity-60">{busy ? "Saving…" : "Save changes"}</button>
      </AdminTitle>
      {msg && <p className="mb-4 rounded-xl bg-teal-50 p-3 text-sm text-teal-600">{msg}</p>}

      <div className="space-y-6">
        {SECTIONS.map((section) => (
          <section key={section.title} className="card p-5 sm:p-6">
            <h2 className="text-xl font-semibold text-maroon-900">{section.title}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {section.fields.map((f) => (
                <div key={f.key} className={f.long || f.key === "announcement" || f.key === "heroTitle" ? "sm:col-span-2" : ""}>
                  <label className="label" htmlFor={`s-${f.key}`}>{f.label}</label>
                  {f.long ? (
                    <textarea id={`s-${f.key}`} rows={3} value={s[f.key] ?? ""} onChange={(e) => setS({ ...s, [f.key]: e.target.value })} className="field" />
                  ) : (
                    <input id={`s-${f.key}`} value={s[f.key] ?? ""} onChange={(e) => setS({ ...s, [f.key]: e.target.value })} className="field" />
                  )}
                  {f.hint && <p className="mt-1 text-xs text-ink-soft">{f.hint}</p>}
                </div>
              ))}
              {section.title === "Home page banner" && (
                <div className="sm:col-span-2">
                  <ImageField label="Banner photo (optional — replaces the logo artwork)" value={s.heroImage ? [s.heroImage] : []} onChange={(v) => setS({ ...s, heroImage: v[0] })} max={1} />
                </div>
              )}
            </div>
          </section>
        ))}

        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-maroon-900">Event décor packages</h2>
            <button type="button" onClick={() => setPackages([...packages, { id: "", name: "New package", tier: "Classic", includes: [] }])} className="btn btn-outline py-2 text-sm">
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {packages.map((p, i) => (
              <div key={i} className="rounded-xl border border-cream-200 bg-cream-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <select value={p.tier} onChange={(e) => updatePkg(i, { tier: e.target.value as EventPackage["tier"] })} className="field w-auto py-1.5 text-sm">
                    <option>Essential</option>
                    <option>Classic</option>
                    <option>Grand</option>
                  </select>
                  <button type="button" onClick={() => setPackages(packages.filter((_, k) => k !== i))} className="rounded-full p-1.5 text-ink-soft hover:bg-rose-50 hover:text-rose-500" aria-label="Remove package"><Trash2 className="h-4 w-4" /></button>
                </div>
                <label className="label mt-3">Name</label>
                <input value={p.name} onChange={(e) => updatePkg(i, { name: e.target.value })} className="field" />
                <label className="label mt-3">Starting price (₹, optional)</label>
                <input type="number" min={0} value={p.priceFrom ?? ""} onChange={(e) => updatePkg(i, { priceFrom: e.target.value ? Number(e.target.value) : undefined })} className="field" placeholder="Empty = on enquiry" />
                <label className="label mt-3">Includes (one per line)</label>
                <textarea rows={4} value={p.includes.join("\n")} onChange={(e) => updatePkg(i, { includes: e.target.value.split("\n") })} className="field text-sm" />
                <label className="label mt-3">Note</label>
                <input value={p.note ?? ""} onChange={(e) => updatePkg(i, { note: e.target.value })} className="field" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </form>
  );
}
