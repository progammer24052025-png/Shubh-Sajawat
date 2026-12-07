/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { IconKey, Tone } from "@/lib/types";
import { CollectionIcon, TONES } from "./icons";

/**
 * Shows the product photo, or a festive placeholder card until the shop
 * uploads real photos.
 */
export function ProductVisual({
  src,
  alt,
  icon = "sparkles",
  tone = "saffron",
  className,
  label = true,
  priority = false,
  sizes = "(min-width: 1024px) 25vw, 50vw",
}: {
  src?: string;
  alt: string;
  icon?: IconKey;
  tone?: Tone;
  className?: string;
  label?: boolean;
  priority?: boolean;
  sizes?: string;
}) {
  if (src?.startsWith("/media/")) {
    return (
      <Image src={src} alt={alt} width={800} height={800} sizes={sizes} priority={priority} className={cn("h-full w-full object-cover", className)} />
    );
  }
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }
  const t = TONES[tone] ?? TONES.saffron;
  return (
    <div
      role="img"
      aria-label={`${alt} (photo coming soon)`}
      className={cn("relative flex h-full w-full items-center justify-center overflow-hidden", className)}
      style={{ background: `linear-gradient(140deg, ${t.from}, ${t.to})` }}
    >
      <div className="absolute inset-0 opacity-40 mandala-dots" />
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/15" />
      <div className="absolute -bottom-10 -left-6 h-28 w-28 rounded-full bg-white/10" />
      <CollectionIcon icon={icon} className="relative h-1/3 w-1/3 max-h-20 max-w-20 text-white/90 drop-shadow" strokeWidth={1.4} />
      {label && (
        <span className="absolute bottom-2 left-2 rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white/90 backdrop-blur-sm">
          Photo coming soon
        </span>
      )}
    </div>
  );
}
