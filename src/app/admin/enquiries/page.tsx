"use client";

import { useMemo } from "react";
import { Trash2 } from "lucide-react";
import { AdminTitle } from "@/components/admin/admin-shell";
import { useNode } from "@/components/admin/use-node";
import { flashElement, useDeepLink } from "@/components/search-palette";
import { deleteNode } from "@/lib/firebase";
import type { EnquiryRecord } from "@/lib/types";

const SOURCE_LABEL: Record<EnquiryRecord["source"], string> = {
  product: "Product",
  list: "Enquiry list",
  wholesale: "Wholesale form",
  event: "Event décor form",
  general: "General",
};

const fmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function AdminEnquiries() {
  const { data, loading, reload } = useNode<Record<string, EnquiryRecord>>("enquiries");
  const list = useMemo(
    () =>
      Object.entries(data ?? {})
        .map(([id, e]) => ({ id, ...e }))
        .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)),
    [data],
  );

  const top = useMemo(() => {
    const counts = new Map<string, number>();
    list.forEach((e) => (e.items ?? []).forEach((i) => counts.set(i.name, (counts.get(i.name) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [list]);

  useDeepLink("focus", (id) => flashElement(`e-${id}`), !loading);

  async function remove(id: string) {
    if (!confirm("Delete this enquiry record?")) return;
    await deleteNode(`enquiries/${id}`);
    await reload();
  }

  return (
    <>
      <AdminTitle
        title="Enquiries"
        subtitle="A copy of each WhatsApp enquiry started from the website. Customers still need to press send in WhatsApp, so not every record becomes a chat."
      />
      {top.length > 0 && (
        <div className="card mb-6 p-5">
          <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-saffron-600">Most asked-about</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {top.map(([name, n]) => (
              <span key={name} className="rounded-full bg-cream-100 px-3 py-1 text-sm">
                {name} <strong className="text-maroon-700">×{n}</strong>
              </span>
            ))}
          </div>
        </div>
      )}
      {loading ? (
        <p className="text-sm text-ink-soft">Loading…</p>
      ) : !list.length ? (
        <div className="card p-8 text-center text-sm text-ink-soft">No enquiries yet.</div>
      ) : (
        <div className="space-y-3">
          {list.map((e) => (
            <div key={e.id} id={`e-${e.id}`} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-saffron-600">{SOURCE_LABEL[e.source] ?? e.source}</p>
                  <p className="text-xs text-ink-soft">{e.createdAt ? fmt.format(e.createdAt) : ""}</p>
                </div>
                <button onClick={() => remove(e.id)} className="rounded-full p-1.5 text-ink-soft hover:bg-rose-50 hover:text-rose-500" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
              {e.items?.length ? (
                <ul className="mt-2 text-sm">
                  {e.items.map((i, k) => (
                    <li key={k}>
                      {i.name} — <strong>{i.qty}</strong> {i.mode === "wholesale" && <span className="text-xs text-teal-600">(wholesale)</span>}
                    </li>
                  ))}
                </ul>
              ) : null}
              {e.note && <p className="mt-2 whitespace-pre-line rounded-lg bg-cream-100 p-2.5 text-xs text-ink-soft">{e.note}</p>}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
