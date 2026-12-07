"use client";

import { usePathname } from "next/navigation";

/** Hides the public header/footer inside the admin panel. */
export function ChromeGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return <>{children}</>;
}
