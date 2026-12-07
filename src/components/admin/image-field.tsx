"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Link2, Upload, X } from "lucide-react";
import { uploadImage } from "@/lib/firebase";

export function ImageField({ value, onChange, max = 8, label = "Photos" }: { value: string[]; onChange: (v: string[]) => void; max?: number; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      const next = [...value];
      for (const f of Array.from(files).slice(0, max - value.length)) {
        next.push(await uploadImage(f));
      }
      onChange(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  function addUrl() {
    const u = url.trim();
    if (!/^https:\/\/\S+$/i.test(u)) {
      setError("Paste a full https:// image link.");
      return;
    }
    onChange([...value, u]);
    setUrl("");
    setError("");
  }

  function move(i: number, d: -1 | 1) {
    const next = [...value];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }

  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap gap-2">
        {value.map((src, i) => (
          <div key={src + i} className="group relative h-24 w-24 overflow-hidden rounded-xl border border-cream-200 bg-cream-100">
            <img src={src} alt="" className="h-full w-full object-cover" />
            {i === 0 && <span className="absolute left-1 top-1 rounded bg-maroon-700 px-1.5 text-[10px] font-semibold text-white">Main</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 p-0.5 opacity-0 transition-opacity group-hover:opacity-100">
              <button type="button" onClick={() => move(i, -1)} className="rounded p-1 text-white hover:bg-white/20" aria-label="Move left"><ArrowLeft className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="rounded p-1 text-white hover:bg-rose-500" aria-label="Remove photo"><X className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => move(i, 1)} className="rounded p-1 text-white hover:bg-white/20" aria-label="Move right"><ArrowRight className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
        {value.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-gold-300 text-xs font-medium text-maroon-700 hover:bg-gold-50 disabled:opacity-60"
          >
            <Upload className="h-5 w-5" />
            {busy ? "Uploading…" : "Upload"}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />
      {value.length < max && (
        <div className="mt-2 flex gap-2">
          <div className="relative flex-1">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image link" className="field py-2 pl-9 text-sm" />
          </div>
          <button type="button" onClick={addUrl} className="btn btn-outline py-2 text-sm">Add</button>
        </div>
      )}
      {error && <p className="mt-1.5 text-xs text-rose-500">{error}</p>}
    </div>
  );
}
