/* Daily seeds keep new-piece placement stable when returning from a PDP. */

import { UNITS_SOLD } from "@/data/salesRank";

export type VisitCounts = Record<string, number>;

const CACHE_KEY = "nf-piece-visits:v1";
const TTL = 60 * 60 * 1000;

/* Seed from 30-day product-page views (2 Nov 2026); live counts replace it. */
export const SEED_VISITS: VisitCounts = {
  "baguette-tennis-bracelet": 909, "roman-numeral-trio-ring": 833, "prism-riviere-bracelet": 544,
  "baguette-eternity-band": 429, "woven-gold-hoops": 356, "linked-trio-ring": 338,
  "prism-cluster-studs-silver": 332, "baguette-huggies": 313, "silk-mesh-cuff": 298,
  "star-point-band": 234, "toggle-link-chain": 200, "heartbead-bracelet": 182,
};

const mulberry = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const daySeed = (d = new Date()) => d.getFullYear() * 1000 + Math.floor((+d - +new Date(d.getFullYear(), 0, 0)) / 864e5);

type StockPiece = { handle: string; availableForSale?: boolean };

export function bestsellerHandles(pieces: StockPiece[], visits: VisitCounts, limit = 10): Set<string> {
  return new Set(pieces.filter((p) => p.availableForSale === true && (visits[p.handle] ?? 0) > 0)
    .sort((a, b) => (visits[b.handle] ?? 0) - (visits[a.handle] ?? 0))
    .map((p) => p.handle).filter((h, i, all) => all.indexOf(h) === i).slice(0, limit));
}

/* Only every twentieth slot may interrupt buyable pieces; surplus sold-out
   cards follow the entire buyable edit, including pinned and colour cards. */
export function placeSoldOut<T extends StockPiece>(pieces: T[]): T[] {
  const available = pieces.filter((p) => p.availableForSale !== false);
  const sold = pieces.filter((p) => p.availableForSale === false);
  const result: T[] = [];
  let soldIndex = 0;
  for (const piece of available) {
    result.push(piece);
    if (result.length % 20 === 19 && soldIndex < sold.length) {
      result.push(sold[soldIndex]);
      soldIndex += 1;
    }
  }
  return [...result, ...sold.slice(soldIndex)];
}

export function orderByVisits<T extends { handle: string; availableForSale?: boolean }>(
  pieces: T[], visits: VisitCounts, seed = daySeed(),
): T[] {
  const rand = mulberry(seed);
  const ranked = pieces
    .filter((p) => p.availableForSale !== false && (visits[p.handle] ?? 0) > 0)
    .sort((a, b) => (visits[b.handle] ?? 0) - (visits[a.handle] ?? 0));
  const scattered = pieces.filter((p) => p.availableForSale !== false && !ranked.includes(p));
  for (const p of scattered) ranked.splice(Math.floor(rand() * (ranked.length + 1)), 0, p);
  return placeSoldOut([...ranked, ...pieces.filter((p) => p.availableForSale === false)]);
}

/* Units sold over 90 days plus the last 30 of them (data/salesRank), so a
   piece selling now outranks one that sold the same earlier. */
export const salesScore = (handle: string) => {
  const sold = UNITS_SOLD[handle];
  return sold ? sold[0] + sold[1] : 0;
};

/* The same counts in the shape bestsellerHandles reads: the Bestseller
   badge marks the ten pieces in stock that sold most, not the most viewed. */
export const SALES_SCORES: VisitCounts = Object.fromEntries(Object.keys(UNITS_SOLD).map((h) => [h, salesScore(h)]));

/* Below this a piece has sold too few to rank on: two or three orders. */
export const MIN_SALES_SCORE = 4;

/* The featured order of a shop page: its chosen leads in their order
   (data/shopLeads), then every piece that sells by how much it sells,
   then the rest by how often they are opened, with pieces nobody has
   opened yet (a new piece) scattered among them for the day. Sold-out
   pieces leave their places for the end (placeSoldOut). */
export function orderForShop<T extends StockPiece>(
  pieces: T[], leads: readonly string[], visits: VisitCounts, seed = daySeed(),
): T[] {
  const inStock = pieces.filter((p) => p.availableForSale !== false);
  const led = leads.flatMap((handle) => inStock.filter((p) => p.handle === handle));
  const selling = inStock
    .filter((p) => !led.includes(p) && salesScore(p.handle) >= MIN_SALES_SCORE)
    .sort((a, b) => salesScore(b.handle) - salesScore(a.handle));
  const rest = pieces.filter((p) => !led.includes(p) && !selling.includes(p));
  return placeSoldOut([...led, ...selling, ...orderByVisits(rest, visits, seed)]);
}

export function readCachedVisits(): VisitCounts {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
    if (c?.v && Object.keys(c.v).length) return c.v;
  } catch { /* private mode */ }
  return SEED_VISITS;
}

export async function fetchVisits(): Promise<VisitCounts | null> {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
    if (c && Date.now() - c.t < TTL) return null;
  } catch { /* ignore */ }
  try {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/shopper-performance?popularity=1`;
    const r = await fetch(url, { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } });
    if (!r.ok) return null;
    const v = (await r.json()) as VisitCounts;
    localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), v }));
    return v;
  } catch { return null; }
}
