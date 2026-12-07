"use client";

import Link from "next/link";
import { useEffect } from "react";
import { BRAND } from "@/lib/config";

// Shown if a page crashes. Keeps the header/footer and gives customers a way forward.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="festive-bg flex min-h-[60vh] flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="text-4xl font-semibold text-maroon-900">Something went wrong</h1>
      <p className="mt-3 max-w-md text-ink-soft">
        Sorry — this page didn&apos;t load properly. Please try again, or message {BRAND.name} on WhatsApp and we&apos;ll help you directly.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button className="btn btn-primary" onClick={() => reset()}>Try again</button>
        <Link href="/" className="btn btn-outline">Home</Link>
      </div>
    </div>
  );
}
