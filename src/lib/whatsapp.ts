import { SITE_URL } from "./config";
import type { EnquiryItem, EnquiryRecord, Product } from "./types";
import { DB_ROOT, DB_URL } from "./utils";

export function waLink(number: string, text?: string) {
  const digits = number.replace(/\D/g, "");
  return text ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : `https://wa.me/${digits}`;
}

export function productMessage(product: Pick<Product, "name" | "slug">, qty = 1, mode: "retail" | "wholesale" = "retail") {
  const lines = [
    "Namaste Shubh Sajawat! 🙏",
    `I'm interested in: *${product.name}*`,
    `Quantity: ${qty}${mode === "wholesale" ? " (wholesale)" : ""}`,
    `${SITE_URL}/products/${product.slug}`,
    "",
    "Please share price and availability.",
  ];
  return lines.join("\n");
}

export function listMessage(items: EnquiryItem[], note?: string) {
  const lines = ["Namaste Shubh Sajawat! 🙏", "I'd like to enquire about these items:", ""];
  items.forEach((item, i) => {
    lines.push(`${i + 1}. *${item.name}* — Qty ${item.qty}${item.mode === "wholesale" ? " (wholesale)" : ""}`);
  });
  if (note?.trim()) lines.push("", `Note: ${note.trim()}`);
  lines.push("", "Please share prices and availability.");
  return lines.join("\n");
}

/**
 * Saves a copy of the enquiry to Firebase so the owner can see what people ask
 * about (Admin → Enquiries). Fire-and-forget; never blocks the WhatsApp hand-off.
 */
export function logEnquiry(record: Omit<EnquiryRecord, "createdAt">) {
  if (!DB_URL || typeof window === "undefined") return;
  const body = JSON.stringify({ ...record, note: record.note?.slice(0, 500) ?? "", createdAt: { ".sv": "timestamp" } });
  try {
    void fetch(`${DB_URL}/${DB_ROOT}/enquiries.json`, { method: "POST", body, keepalive: true }).catch(() => {});
  } catch {
    // ignore
  }
}
