// Forgiving text search shared by the website and admin search boxes.
// Ignores case and accents, needs every word to match, and tolerates small typos
// ("baloon" → balloon, "diwa" → diya, "toaran" → toran).

export type SearchItem = {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  image?: string;
  href?: string;
  /** Extra words that should find this item (tags, description, labels…). */
  keywords?: string;
  /** Run instead of navigating (quick actions). */
  action?: () => void;
};

// Common spellings customers and staff type for the same thing.
const SYNONYMS: Record<string, string[]> = {
  diya: ["diwa", "diyas", "deeya", "deepak", "lamp"],
  toran: ["toaran", "torans", "bandarwal", "bandhanwar", "door hanging"],
  rangoli: ["rangolis", "rangoli mat"],
  balloon: ["baloon", "ballon", "balloons", "baloons"],
  ganpati: ["ganesh", "ganesha", "ganapati"],
  navratri: ["navaratri", "garba", "dandiya"],
  diwali: ["deepavali", "divali"],
  wedding: ["shaadi", "marriage", "vivah"],
  lights: ["light", "lighting", "string lights", "fairy lights", "led"],
  envelope: ["lifafa", "shagun", "envelopes"],
  wholesale: ["bulk", "moq", "dealer"],
};

const ALIAS = new Map<string, string>();
for (const [word, alts] of Object.entries(SYNONYMS)) for (const a of alts) ALIAS.set(a, word);

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ऀ-૿₹]+/g, " ")
    .trim();

/** Levenshtein distance capped at 2 (cheap for short words). */
function close(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  const max = a.length >= 6 ? 2 : 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}

/** Score one query word against an item's words; 0 = no match. */
function wordScore(q: string, words: string[], title: string): number {
  const canon = ALIAS.get(q) ?? q;
  let best = 0;
  for (const w of words) {
    const wc = ALIAS.get(w) ?? w;
    if (wc === canon) best = Math.max(best, 10);
    else if (wc.startsWith(canon)) best = Math.max(best, 7);
    else if (canon.length >= 3 && wc.includes(canon)) best = Math.max(best, 4);
    else if (canon.length >= 4 && close(canon, wc)) best = Math.max(best, 3);
  }
  if (best && title.includes(canon)) best += 3;
  return best;
}

/** Items matching every word of the query, best first. Empty query → []. */
export function searchItems(items: SearchItem[], query: string, limitPerGroup = 6): SearchItem[] {
  const q = normalize(query).split(" ").filter(Boolean);
  if (!q.length) return [];
  const scored: { item: SearchItem; score: number }[] = [];
  for (const item of items) {
    const title = normalize(item.title);
    const words = normalize(`${item.title} ${item.subtitle ?? ""} ${item.keywords ?? ""} ${item.group}`).split(" ");
    let total = 0;
    for (const term of q) {
      const s = wordScore(term, words, title);
      if (!s) {
        total = 0;
        break;
      }
      total += s;
    }
    if (total) scored.push({ item, score: total + (title.startsWith(normalize(query)) ? 5 : 0) });
  }
  scored.sort((a, b) => b.score - a.score);
  const perGroup = new Map<string, number>();
  return scored
    .filter(({ item }) => {
      const n = perGroup.get(item.group) ?? 0;
      perGroup.set(item.group, n + 1);
      return n < limitPerGroup;
    })
    .map((s) => s.item);
}
