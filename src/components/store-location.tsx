import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { MAP_QUERY } from "@/lib/config";
import type { StoreSettings } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";

export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(MAP_QUERY)}`;

export function MapEmbed({ className }: { className?: string }) {
  return (
    <iframe
      title="Shubh Sajawat location on Google Maps"
      src={`https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  );
}

export function StoreLocation({ settings }: { settings: StoreSettings }) {
  return (
    <div className="card grid overflow-hidden lg:grid-cols-[1fr_1.3fr]">
      <div className="flex flex-col p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-600">Visit our store</p>
        <h2 className="mt-2 text-3xl font-semibold text-maroon-900">Come see the colours in person</h2>
        <ul className="mt-6 space-y-4 text-[0.95rem]">
          <li className="flex gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-maroon-50 text-maroon-700"><MapPin className="h-4 w-4" /></span>
            <span className="text-ink-soft">
              <strong className="block text-ink">{settings.addressLine1}</strong>
              {settings.addressLine2}, {settings.city} {settings.pincode}
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-saffron-50 text-saffron-600"><Clock className="h-4 w-4" /></span>
            <span className="text-ink-soft">
              <strong className="block text-ink">Open every day</strong>
              {settings.hours}
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-600"><Phone className="h-4 w-4" /></span>
            <span className="text-ink-soft">
              <strong className="block text-ink">Call or WhatsApp</strong>
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-maroon-700">{settings.phone}</a>
            </span>
          </li>
        </ul>
        <div className="mt-7 flex flex-wrap gap-2.5">
          <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            <Navigation className="h-4 w-4" /> Get directions
          </a>
          <a href={waLink(settings.whatsapp, "Namaste! Is the store open today? 🙏")} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
            <WhatsAppIcon className="h-4 w-4" /> WhatsApp
          </a>
        </div>
      </div>
      <MapEmbed className="h-72 w-full border-0 lg:h-full lg:min-h-[420px]" />
    </div>
  );
}
