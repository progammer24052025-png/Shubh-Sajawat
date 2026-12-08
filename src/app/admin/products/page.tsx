"use client";

/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { AdminTitle } from "@/components/admin/admin-shell";
import { ImageField } from "@/components/admin/image-field";
import { useNode } from "@/components/admin/use-node";
import { flashElement, useDeepLink } from "@/components/search-palette";
import { searchItems } from "@/lib/search";
import { clean, deleteNode, readNode, refreshSite, writeNode } from "@/lib/firebase";
import type { Availability, Collection, Product } from "@/lib/types";
import { AVAILABILITY_LABEL, cn, formatPrice, slugify } from "@/lib/utils";

const EMPTY: Product = { id: "", slug: "", name: "", collection: "", description: "", availability: "both", images: [], inStock: true, featured: false, isNew: false, tags: [] };

export default function AdminProducts() {
  const products = useNode<Record<string, Product>>("products");
  const collections = useNode<Record<string, Collection>>("collections");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [editing, setEditing] = useState<Product | null>(null);

  const cols = useMemo(() => Object.values(collections.data ?? {}).sort((a, b) => a.order - b.order), [collections.data]);
  const colName = useMemo(() => new Map(cols.map((c) => [c.slug, c.name])), [cols]);
  const list = useMemo(() => {
    const all = Object.values(products.data ?? {}).filter((p) => cat === "all" || p.collection === cat);
    if (!q.trim()) return all.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    // Same forgiving search as the admin search box: name, tags, description, collection.
    const byId = new Map(all.map((p) => [p.id, p]));
    const hits = searchItems(
      all.map((p) => ({ id: p.id, group: "p", title: p.name, keywords: [p.slug, p.description, colName.get(p.collection) ?? "", ...(p.tags ?? [])].join(" ") })),
      q,
      1000,
    );
    return hits.map((h) => byId.get(h.id)!).filter(Boolean);
  }, [products.data, q, cat, colName]);

  useDeepLink(
    "edit",
    (id) => {
      const p = products.data?.[id] ?? Object.values(products.data ?? {}).find((x) => x.id === id);
      if (p) setEditing({ ...EMPTY, ...p, images: p.images ?? [], tags: p.tags ?? [] });
    },
    Boolean(products.data),
  );
  useDeepLink("new", () => setEditing({ ...EMPTY, collection: cols[0]?.slug ?? "" }), !collections.loading);

  async function remove(p: Product) {
    if (!confirm(`Delete “${p.name}”? This cannot be undone.`)) return;
    await deleteNode(`products/${p.id}`);
    await refreshSite();
    await products.reload();
  }

  return (
    <>
      <AdminTitle title="Products" subtitle={`${Object.keys(products.data ?? {}).length} products`}>
        <button onClick={() => setEditing({ ...EMPTY, collection: cols[0]?.slug ?? "" })} className="btn btn-primary">
          <Plus className="h-4 w-4" /> Add product
        </button>
      </AdminTitle>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, tag, description…" className="field pl-9" />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="field sm:w-60">
          <option value="all">All collections</option>
          {cols.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      {products.loading ? (
        <p className="text-sm text-ink-soft">Loading…</p>
      ) : list.length === 0 ? (
        <div className="card p-8 text-center text-sm text-ink-soft">No products yet. Add one, or load the starter catalogue from the Dashboard.</div>
      ) : (
        <div className="card divide-y divide-cream-200">
          {list.map((p) => (
            <div key={p.id} className="flex items-center gap-3 p-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-cream-100">
                {p.images?.[0] ? <img src={p.images[0]} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-[10px] text-ink-soft">No photo</span>}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{p.name}</p>
                <p className="truncate text-xs text-ink-soft">
                  {colName.get(p.collection) ?? p.collection} · {formatPrice(p.priceFrom) ?? "On enquiry"} · {AVAILABILITY_LABEL[p.availability]}
                  {p.inStock === false && " · Out of stock"}
                  {p.featured && " · ★ Featured"}
                </p>
              </div>
              <button onClick={() => setEditing({ ...EMPTY, ...p, images: p.images ?? [], tags: p.tags ?? [] })} className="rounded-full p-2 text-maroon-700 hover:bg-maroon-50" aria-label={`Edit ${p.name}`}>
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => remove(p)} className="rounded-full p-2 text-ink-soft hover:bg-rose-50 hover:text-rose-500" aria-label={`Delete ${p.name}`}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <ProductEditor
          initial={editing}
          collections={cols}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await products.reload();
          }}
        />
      )}
    </>
  );
}

function ProductEditor({ initial, collections, onClose, onSaved }: { initial: Product; collections: Collection[]; onClose: () => void; onSaved: () => void }) {
  const [p, setP] = useState<Product>(initial);
  const [tags, setTags] = useState((initial.tags ?? []).join(", "));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isNew = !initial.id;
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((prev) => ({ ...prev, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!p.name.trim() || !p.collection) return setError("Name and collection are required.");
    setBusy(true);
    setError("");
    try {
      let id = p.id;
      if (isNew) {
        const base = slugify(p.name) || `item-${Date.now()}`;
        id = base;
        let n = 2;
        while (await readNode(`products/${id}`)) id = `${base}-${n++}`;
      }
      const record: Product = {
        ...p,
        id,
        slug: id,
        name: p.name.trim(),
        description: p.description.trim(),
        priceFrom: p.priceFrom && p.priceFrom > 0 ? Math.round(p.priceFrom) : undefined,
        moq: p.moq && p.moq > 0 ? Math.round(p.moq) : undefined,
        unit: p.unit?.trim() || undefined,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        createdAt: p.createdAt ?? Date.now(),
      };
      await writeNode(`products/${id}`, clean(record));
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
      <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-xl flex-col bg-cream-50 shadow-2xl">
        <div className="flex items-center justify-between border-b border-gold-100 px-5 py-4">
          <h2 className="text-xl font-semibold text-maroon-900">{isNew ? "Add product" : "Edit product"}</h2>
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-cream-100" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div>
            <label className="label" htmlFor="p-name">Name *</label>
            <input id="p-name" value={p.name} onChange={(e) => set("name", e.target.value)} className="field" required maxLength={120} />
          </div>
          <div>
            <label className="label" htmlFor="p-col">Collection *</label>
            <select id="p-col" value={p.collection} onChange={(e) => set("collection", e.target.value)} className="field" required>
              <option value="">Select…</option>
              {collections.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="p-desc">Description</label>
            <textarea id="p-desc" value={p.description} onChange={(e) => set("description", e.target.value)} rows={3} className="field" maxLength={600} />
          </div>
          <ImageField value={p.images} onChange={(v) => set("images", v)} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="p-price">Starting price (₹)</label>
              <input id="p-price" type="number" min={0} value={p.priceFrom ?? ""} onChange={(e) => set("priceFrom", e.target.value ? Number(e.target.value) : undefined)} className="field" placeholder="Empty = on enquiry" />
            </div>
            <div>
              <label className="label" htmlFor="p-unit">Unit</label>
              <input id="p-unit" value={p.unit ?? ""} onChange={(e) => set("unit", e.target.value)} className="field" placeholder="per piece / per pair" />
            </div>
            <div>
              <label className="label" htmlFor="p-avail">Sold as</label>
              <select id="p-avail" value={p.availability} onChange={(e) => set("availability", e.target.value as Availability)} className="field">
                {(Object.keys(AVAILABILITY_LABEL) as Availability[]).map((a) => (
                  <option key={a} value={a}>{AVAILABILITY_LABEL[a]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="p-moq">Wholesale MOQ</label>
              <input id="p-moq" type="number" min={0} value={p.moq ?? ""} onChange={(e) => set("moq", e.target.value ? Number(e.target.value) : undefined)} className="field" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="p-tags">Search tags (comma separated)</label>
            <input id="p-tags" value={tags} onChange={(e) => setTags(e.target.value)} className="field" placeholder="toran, door, bandhanwar" />
          </div>
          <div className="flex flex-wrap gap-2">
            {([
              ["inStock", "In stock"],
              ["featured", "Featured on home page"],
              ["isNew", "New arrival"],
            ] as const).map(([k, label]) => (
              <label key={k} className={cn("flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm", p[k] ? "border-teal-400 bg-teal-50 text-teal-600" : "border-cream-200 bg-white text-ink-soft")}>
                <input type="checkbox" checked={Boolean(p[k])} onChange={(e) => set(k, e.target.checked)} className="accent-teal-500" /> {label}
              </label>
            ))}
          </div>
          {error && <p className="text-sm text-rose-500">{error}</p>}
        </div>
        <div className="flex justify-end gap-2 border-t border-gold-100 px-5 py-4">
          <button type="button" onClick={onClose} className="btn btn-outline">Cancel</button>
          <button disabled={busy} className="btn btn-primary disabled:opacity-60">{busy ? "Saving…" : "Save product"}</button>
        </div>
      </form>
    </div>
  );
}
