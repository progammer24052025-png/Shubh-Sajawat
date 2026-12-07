"use client";

import { usePathname } from "next/navigation";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";
import { useStore } from "./store-provider";

export function WhatsAppFab() {
  const pathname = usePathname();
  const { settings } = useStore();
  if (pathname.startsWith("/admin")) return null;
  return (
    <a
      href={waLink(settings.whatsapp, "Namaste Shubh Sajawat! 🙏 I have a question about your décor.")}
      target="_blank"
      rel="noopener noreferrer"
      className="group fixed bottom-5 right-4 z-40 flex items-center gap-2 rounded-full bg-[#1fa855] py-3 pl-3 pr-3 text-white shadow-[0_10px_30px_-8px_rgba(31,168,85,0.8)] transition-all hover:bg-[#178a45] sm:bottom-6 sm:right-6 sm:pr-5"
      aria-label="Chat on WhatsApp"
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#1fa855]/30 [animation-duration:2.5s]" aria-hidden />
      <WhatsAppIcon className="h-7 w-7" />
      <span className="hidden text-sm font-semibold sm:inline">Chat on WhatsApp</span>
    </a>
  );
}
