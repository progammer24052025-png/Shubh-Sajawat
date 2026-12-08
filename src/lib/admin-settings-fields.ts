import type { StoreSettings } from "./types";

// Text fields on Admin → Settings (also used by admin search).
export type TextKey = Exclude<keyof StoreSettings, "heroImage">;

export const SETTINGS_SECTIONS: { title: string; fields: { key: TextKey; label: string; long?: boolean; hint?: string }[] }[] = [
  {
    title: "Home page banner",
    fields: [
      { key: "announcement", label: "Announcement bar (top of every page)", hint: "Change it for each festival, e.g. “Diwali stock is in!”" },
      { key: "heroEyebrow", label: "Small heading above the title" },
      { key: "heroTitle", label: "Main title", hint: "The last word is shown in the script font." },
      { key: "heroSubtitle", label: "Subtitle", long: true },
    ],
  },
  {
    title: "Store details",
    fields: [
      { key: "phone", label: "Phone (shown on site)" },
      { key: "whatsapp", label: "WhatsApp number (digits with country code)", hint: "e.g. 919054095859" },
      { key: "addressLine1", label: "Address line 1" },
      { key: "addressLine2", label: "Address line 2" },
      { key: "city", label: "City, State" },
      { key: "pincode", label: "PIN code" },
      { key: "hours", label: "Opening hours" },
      { key: "instagram", label: "Instagram link" },
      { key: "deliveryNote", label: "Delivery note (shown on product pages)", long: true },
    ],
  },
];
