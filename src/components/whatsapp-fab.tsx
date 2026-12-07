"use client";

import { usePathname } from "next/navigation";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";
import { useStore } from "./store-provider";

// Small round button, raised above the page bottom so it never covers footer links.
export function WhatsAppFab() {
  const pathname = usePathname();
  const { settings } = useStore();
  if (pathname.startsWith("/admin")) return null;
  return (
    <a
      href={waLink(settings.whatsapp, "Namaste Shubh Sajawat! 🙏 I have a question about your décor.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="group fixed bottom-5 right-4 z-40 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#15803d] text-white shadow-[0_8px_24px_-8px_rgba(21,128,61,0.8)] ring-2 ring-white/80 transition-transform hover:scale-105 hover:bg-[#116932] sm:bottom-24 sm:right-6"
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#15803d]/20 [animation-duration:3s]" aria-hidden />
      <WhatsAppIcon className="h-6 w-6" />
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-maroon-900 px-3 py-1.5 text-xs font-semibold text-cream-50 opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
        Chat on WhatsApp
      </span>
    </a>
  );
}
