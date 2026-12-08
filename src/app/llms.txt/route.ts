import { getCatalog } from "@/lib/catalog";
import { BRAND, DEVELOPER, SITE_URL } from "@/lib/config";

export const revalidate = 3600;

export async function GET() {
  const { collections, settings } = await getCatalog();
  const body = [
    `# ${BRAND.name}`,
    "",
    `> ${BRAND.description}`,
    "",
    "## Store",
    `- Address: ${settings.addressLine1}, ${settings.addressLine2}, ${settings.city} ${settings.pincode}, India`,
    `- Hours: ${settings.hours}`,
    `- Phone / WhatsApp: ${settings.phone}`,
    `- Instagram: ${settings.instagram}`,
    "- Sells: retail and wholesale; also balloon and event decoration services",
    "- Ordering: via WhatsApp or in store (no online payment)",
    "",
    "## Collections",
    ...collections.map((c) => `- [${c.name}](${SITE_URL}/collections/${c.slug}): ${c.description}`),
    "",
    "## Pages",
    `- [All products](${SITE_URL}/products)`,
    `- [Event & balloon decoration](${SITE_URL}/event-decoration)`,
    `- [Wholesale](${SITE_URL}/wholesale)`,
    `- [Visit the store](${SITE_URL}/visit)`,
    `- [FAQ](${SITE_URL}/faq)`,
    "",
    "## Website",
    `- Designed and developed by [${DEVELOPER.name}](${DEVELOPER.url})`,
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
