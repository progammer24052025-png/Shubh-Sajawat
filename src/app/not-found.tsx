import Link from "next/link";
import { Lotus } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="festive-bg flex min-h-[60vh] flex-col items-center justify-center px-4 py-20 text-center">
      <Lotus className="h-10 w-20" />
      <h1 className="mt-4 text-4xl font-semibold text-maroon-900">Page not found</h1>
      <p className="mt-3 max-w-md text-ink-soft">This page may have moved, or the item is no longer listed. Have a look at our collections instead.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/collections" className="btn btn-primary">Browse collections</Link>
        <Link href="/" className="btn btn-outline">Home</Link>
      </div>
    </div>
  );
}
