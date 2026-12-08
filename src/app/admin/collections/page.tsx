"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { AdminTitle } from "@/components/admin/admin-shell";
import { ImageField } from "@/components/admin/image-field";
import { useNode } from "@/components/admin/use-node";
import { useDeepLink } from "@/components/search-palette";
import { CollectionIcon, TONES } from "@/components/icons";
import { GROUPS } from "@/lib/config";
import { clean, deleteNode, readNode, refreshSite, writeNode } from "@/lib/firebase";
import type { Collection, GroupId, IconKey, Product, Tone } from "@/lib/types";
import { slugify } from "@/lib/utils";

const ICON_KEYS: IconKey[] = ["diya", "coins", "flower", "sparkles", "rings", "heart", "baby", "balloon", "door", "palette", "square", "lights", "gift", "star"];
const TONE_KEYS = Object.keys(TONES) as Tone[];

export default function AdminCollections() {
  const { data, loading, reload } = useNode<Record<string, Collection>>("collections");
  const [editing, setEditing] = useState<Collection | null>(null);
  const list = useMemo(() => Object.values(data ?? {}).sort((a, b) => a.order - b.order), [data]);
  useDeepLink("edit", (slug) => { const c = data?.[slug] ?? list.find((x) => x.slug === slug); if (c) setEditing(c); }, Boolean(data));
  useDeepLink("new", () => setEditing({ slug: "", name: "", group: "festivals", tagline: "", description: "", icon: "sparkles", tone: "saffron", order: list.length + 1 }), !loading);

  async function remove(c: Collection) {
    const products = await readNode<Record<string, Product>>("products");
    const used = Object.values(products ?? {}).filter((p) => p.collection === c.slug).length;
    if (used) return alert(`“${c.name}” still has ${used} products. Move or delete them first.`);
    if (!confirm(`Delete the “${c.name}” collection?`)) return;
    await deleteNode(`collections/${c.slug}`);
    await refreshSite();
    await reload();
  }

  return (
    <>
      <AdminTitle title="Collections" subtitle="Festival and occasion categories shown on the website.">
        <button
          onClick={() => setEditing({ slug: "", name: "", group: "festivals", tagline: "", description: "", icon: "sparkles", tone: "saffron", order: list.length + 1 })}
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4" /> Add collection
        </button>
      </AdminTitle>
      {loading ? (
        <p className="text-sm text-ink-soft">Loading…</p>
      ) : !list.length ? (
        <div className="card p-8 text-center text-sm text-ink-soft">No collections yet — load the starter catalogue from the Dashboard.</div>
      ) : (
        <div className="card divide-y divide-cream-200">
          {list.map((c) => (
            <div key={c.slug} className="flex items-center gap-3 p-3">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TONES[c.tone]?.soft} ${TONES[c.tone]?.text}`}>
                <CollectionIcon icon={c.icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{c.name}</p>
                <p className="truncate text-xs text-ink-soft">{GROUPS.find((g) => g.id === c.group)?.name} · order {c.order}</p>
              </div>
              <button onClick={() => setEditing(c)} className="rounded-full p-2 text-maroon-700 hover:bg-maroon-50" aria-label={`Edit ${c.name}`}><Pencil className="h-4 w-4" /></button>
              <button onClick={() => remove(c)} className="rounded-full p-2 text-ink-soft hover:bg-rose-50 hover:text-rose-500" aria-label={`Delete ${c.name}`}><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
      {editing && <CollectionEditor initial={editing} onClose={() => setEditing(null)} onSaved={async () => { setEditing(null); await reload(); }} />}
    </>
  );
}

function CollectionEditor({ initial, onClose, onSaved }: { initial: Collection; onClose: () => void; onSaved: () => void }) {
  const [c, setC] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isNew = !initial.slug;
  const set = <K extends keyof Collection>(k: K, v: Collection[K]) => setC((prev) => ({ ...prev, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!c.name.trim()) return setError("Name is required.");
    setBusy(true);
    try {
      const slug = isNew ? slugify(c.name) : c.slug;
      if (isNew && (await readNode(`collections/${slug}`))) throw new Error("A collection with this name already exists.");
      await writeNode(`collections/${slug}`, clean({ ...c, slug, name: c.name.trim(), image: c.image || undefined }));
      await refreshSite();
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-lg flex-col bg-cream-50 shadow-2xl">
        <div className="flex items-center justify-between border-b border-gold-100 px-5 py-4">
          <h2 className="text-xl font-semibold text-maroon-900">{isNew ? "Add collection" : "Edit collection"}</h2>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-cream-100" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div>
            <label className="label" htmlFor="c-name">Name *</label>
            <input id="c-name" value={c.name} onChange={(e) => set("name", e.target.value)} className="field" required maxLength={60} />
            {!isNew && <p className="mt-1 text-xs text-ink-soft">Web address: /collections/{c.slug}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="c-group">Category</label>
              <select id="c-group" value={c.group} onChange={(e) => set("group", e.target.value as GroupId)} className="field">
                {GROUPS.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="c-order">Display order</label>
              <input id="c-order" type="number" value={c.order} onChange={(e) => set("order", Number(e.target.value))} className="field" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="c-tag">Tagline</label>
            <input id="c-tag" value={c.tagline} onChange={(e) => set("tagline", e.target.value)} className="field" maxLength={60} />
          </div>
          <div>
            <label className="label" htmlFor="c-desc">Description</label>
            <textarea id="c-desc" value={c.description} onChange={(e) => set("description", e.target.value)} rows={3} className="field" maxLength={300} />
          </div>
          <div>
            <span className="label">Icon</span>
            <div className="flex flex-wrap gap-1.5">
              {ICON_KEYS.map((k) => (
                <button key={k} type="button" onClick={() => set("icon", k)} className={`flex h-10 w-10 items-center justify-center rounded-lg border ${c.icon === k ? "border-maroon-600 bg-maroon-50 text-maroon-700" : "border-cream-200 bg-white text-ink-soft"}`} aria-label={k}>
                  <CollectionIcon icon={k} className="h-5 w-5" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="label">Colour</span>
            <div className="flex gap-2">
              {TONE_KEYS.map((t) => (
                <button key={t} type="button" onClick={() => set("tone", t)} className={`h-9 w-9 rounded-full ring-offset-2 ${c.tone === t ? "ring-2 ring-maroon-600" : ""}`} style={{ background: `linear-gradient(140deg, ${TONES[t].from}, ${TONES[t].to})` }} aria-label={t} />
              ))}
            </div>
          </div>
          <ImageField label="Cover photo (optional)" value={c.image ? [c.image] : []} onChange={(v) => set("image", v[0])} max={1} />
          {error && <p className="text-sm text-rose-500">{error}</p>}
        </div>
        <div className="flex justify-end gap-2 border-t border-gold-100 px-5 py-4">
          <button type="button" onClick={onClose} className="btn btn-outline">Cancel</button>
          <button disabled={busy} className="btn btn-primary disabled:opacity-60">{busy ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </div>
  );
}
