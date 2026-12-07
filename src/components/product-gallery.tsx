"use client";

import { useState } from "react";
import type { IconKey, Tone } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductVisual } from "./product-visual";

export function ProductGallery({ images, name, icon, tone }: { images: string[]; name: string; icon?: IconKey; tone?: Tone }) {
  const [active, setActive] = useState(0);
  const current = images[active];
  return (
    <div>
      <div className="card aspect-square overflow-hidden">
        <ProductVisual src={current} alt={name} icon={icon} tone={tone} priority sizes="(min-width: 1024px) 50vw, 100vw" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              className={cn("h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2", i === active ? "border-maroon-600" : "border-transparent opacity-70 hover:opacity-100")}
              aria-label={`Show photo ${i + 1}`}
            >
              <ProductVisual src={src} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
