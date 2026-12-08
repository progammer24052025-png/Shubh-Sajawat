"use client";

/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { AdminTitle } from "@/components/admin/admin-shell";
import { ImageField } from "@/components/admin/image-field";
import { flashElement, useDeepLink } from "@/components/search-palette";
import { useNode } from "@/components/admin/use-node";
import { deleteNode, newId, refreshSite, writeNode } from "@/lib/firebase";
import type { GalleryItem } from "@/lib/types";

export default function AdminGallery() {
  const { data, loading, reload } = useNode<Record<string, GalleryItem>>("gallery");
  const list = useMemo(() => Object.values(data ?? {}).sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)), [data]);
  const [images, setImages] = useState<string[]>([]);
  const [caption, setCaption] = useState("");
  const [occasion, setOccasion] = useState("");
  const [busy, setBusy] = useState(false);

  useDeepLink("focus", (id) => flashElement(id === "gallery-form" ? id : `g-${id}`), !loading);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!images.length) return;
    setBusy(true);
    try {
      for (const image of images) {
        const id = newId("gallery");
        await writeNode(`gallery/${id}`, { id, image, caption: caption.trim(), occasion: occasion.trim(), createdAt: Date.now() });
      }
      setImages([]);
      setCaption("");
      setOccasion("");
      await refreshSite();
      await reload();
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: GalleryItem) {
    if (!confirm("Remove this photo from the gallery?")) return;
    await deleteNode(`gallery/${item.id}`);
    await refreshSite();
    await reload();
  }

  return (
    <>
      <AdminTitle title="Gallery" subtitle="Photos of setups and displays shown on the Gallery page." />
      <form id="gallery-form" onSubmit={add} className="card mb-6 space-y-4 p-5">
        <ImageField label="Add photos" value={images} onChange={setImages} max={10} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="g-cap">Caption</label>
            <input id="g-cap" value={caption} onChange={(e) => setCaption(e.target.value)} className="field" placeholder="Pastel birthday arch, Adajan" maxLength={120} />
          </div>
          <div>
            <label className="label" htmlFor="g-occ">Occasion</label>
            <input id="g-occ" value={occasion} onChange={(e) => setOccasion(e.target.value)} className="field" placeholder="Birthday" maxLength={40} />
          </div>
        </div>
        <button disabled={busy || !images.length} className="btn btn-primary disabled:opacity-50">{busy ? "Saving…" : "Add to gallery"}</button>
      </form>
      {loading ? (
        <p className="text-sm text-ink-soft">Loading…</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {list.map((g) => (
            <div key={g.id} id={`g-${g.id}`} className="card overflow-hidden">
              <img src={g.image} alt="" className="aspect-square w-full object-cover" />
              <div className="flex items-start justify-between gap-2 p-2.5">
                <p className="text-xs text-ink-soft">{g.occasion && <strong className="block text-ink">{g.occasion}</strong>}{g.caption}</p>
                <button onClick={() => remove(g)} className="rounded-full p-1.5 text-ink-soft hover:bg-rose-50 hover:text-rose-500" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
