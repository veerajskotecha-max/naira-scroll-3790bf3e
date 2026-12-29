/* The light list of all pieces, one file of texts and photographs for each product page, and what belongs together.
   Reads trial/ship/{merged,live,pictures}.json and trial/app3/src/kin.json; writes into the shop. */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { orderForShop, SEED_VISITS } from "@/lib/shopOrder";
import { leadsFor, SHOP_LEADS } from "@/data/shopLeads";

const S = "S/";
const R = (f: string) => JSON.parse(readFileSync(S + f, "utf8"));
const D = R("trial/ship/merged.json"), LIVE = new Map<string, any>(R("trial/ship/live.json").map((p: any) => [p.handle, p]));
const NEW: Record<string, string> = R("trial/ship/pictures.json"), KIN = R("trial/app3/src/kin.json");
const SHOP = S + "ship/", DATA = SHOP + "src/data/calm/", PAGES = SHOP + "public/assets/j/d/";
mkdirSync(DATA, { recursive: true }); mkdirSync(PAGES, { recursive: true });

/* Every photograph under its new name, everywhere. */
const at = <T,>(o: T): T => {
  if (typeof o === "string") {
    if (!/^p\/\S+\.webp(#|$)/.test(o)) return o;
    if (!NEW[o]) throw new Error("no picture for " + o);
    return NEW[o] as T;
  }
  if (Array.isArray(o)) return o.map(at) as T;
  if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => [k, at(v)])) as T;
  return o;
};
const only = (o: any, keys: string[]) => (o ? Object.fromEntries(keys.filter((k) => o[k] !== undefined && o[k] !== null).map((k) => [k, o[k]])) : undefined);
const slug = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const AGE = new Map<string, number>((R("trial/ship/newest.json") as string[]).map((h, i) => [h, i]));
const LANDS = R("trial/ship/landings.json") as Record<string, string[]>;
const kindOf = new Map<string, string>(D.cards.flatMap((c: any) => c.of.map((h: string) => [h, c.kind])));
const WIDE = ["clover-garland-necklace", "emerald-carre-bracelet", "pearl-legacy-necklace", "prism-riviere-bracelet", "baguette-tennis-necklace", "baguette-eternity-band", "kiss-knot-bangle", "emerald-halo-c-hoops", "duo-link-necklace", "cushion-halo-ring", "rouge-riviere-bracelet", "pear-fringe-wave-necklace"];

/* What each page has for itself; the rest of a piece is in the list, for the shop, the bag, the search and the try-on. */
const PAGE = ["her", "whole", "choice", "jewel", "real", "pins", "room", "blurb", "tip", "stays", "about", "details", "photos", "link", "long", "also", "turned"];
const LIGHT = ["name", "place", "price", "was", "size", "sized", "pair", "made", "tone", "metal", "fits", "measure", "check", "tile", "ends", "ok", "out", "pre", "family", "colour", "mark", "slim", "wide"];
const WHOLE = ["thumb", "ar", "box", "run", "part"];
const id = (gid: string) => Number(gid.split("/").pop());
const pages = new Map<string, any[]>();
const LITTLE = R("trial/ship/little.json") as Record<string, { link: string; peek?: string }>; // little.py
const full = D.all.map((p: any) => at(p));
full.forEach((p: any) => {
  const l = LITTLE[p.handle];
  if (l) p.link = l.link;
  if (l?.peek) p.her.peek = l.peek;
});
full.forEach((p: any) => pages.set(p.family ?? p.handle, [...(pages.get(p.family ?? p.handle) ?? []), p]));

readdirSync(PAGES).forEach((f) => unlinkSync(PAGES + f)); // the files this script itself wrote before
const file = new Map<string, string>();
let raw = 0;
for (const [page, of] of pages) {
  const kin = Object.fromEntries(Object.entries(KIN).filter(([k]) => of.some((p) => k.split("~")[0] === p.handle)));
  const said = JSON.stringify({ pieces: Object.fromEntries(of.map((p) => [p.handle, only(p, PAGE)])), kin });
  const name = `${slug(page)}-${createHash("sha1").update(said).digest("hex").slice(0, 8)}`;
  writeFileSync(`${PAGES}${name}.json`, said);
  of.forEach((p) => file.set(p.handle, name));
  raw += said.length;
}
const light = full.map((p: any) => {
  const live = LIVE.get(p.handle)!;
  const us = (o: { name: string; values: string[] }, v: string) => (/size/i.test(o.name) ? `US ${v}` : v);
  return {
    handle: p.handle,
    ...(p.key !== p.handle && { key: p.key }),
    ...only(p, LIGHT),
    /* As it is on sale today. */
    price: live.price, was: live.was && live.was > live.price ? live.was : undefined,
    out: live.there ? undefined : true, pre: live.pre && live.there ? true : undefined,
    kind: kindOf.get(p.handle),
    /* Its name in Shopify when this was prepared, where the shop writes it otherwise: only a later change of it counts. */
    ...(live.title !== p.name && { title: live.title }),
    id: id(live.variantId),
    her: only({ ...p.her, ...(WIDE.includes(p.handle) ? {} : { near: undefined }) }, ["lay", "ear", "in", "near"]),
    whole: only(p.whole, WHOLE),
    ...(p.small && { small: only(p.small, WHOLE) }),
    ...(p.choice && {
      ok: live.variants.filter((v: any) => v.there).map((v: any) => live.options.map((o: any) => us(o, v.options[o.name])).join(" / ")),
      choice: p.choice.map((c: any, i: number) => ({ name: c.name, of: c.of.map((o: any) => ({ ...(live.variants.some((v: any) => v.there && us(live.options[i], v.options[live.options[i].name]) === o.say) ? {} : { out: true }), ...only(o, ["say", "tone", "mark", "tile"]), ...(o.whole && { whole: only(o.whole, WHOLE) }), ...(o.her && { her: only(o.her, ["on", "in", "lay"]) }) })) })),
      ids: Object.fromEntries(live.variants.map((v: any) => [live.options.map((o: any) => us(o, v.options[o.name])).join(" / "), id(v.id)])),
    }),
    page: file.get(p.handle),
  };
});

/* The cards of the shop in its own order: the owner's chosen pieces first, then what sells; what sells is mixed, so no kind stands in a run. What is sold out goes to the end when the page is drawn. */
const by = new Map(light.map((p: any) => [p.handle, p]));
const flat = D.all.map((p: any) => ({ handle: p.handle, availableForSale: true }));
const rank = new Map(orderForShop(flat, leadsFor("All"), SEED_VISITS, 1).map((p, i) => [p.handle, i]));
const led = new Set(SHOP_LEADS.All);
const place = (c: any) => Math.min(...c.of.map((h: string) => rank.get(h)!));
const sorted = [...D.cards].sort((a: any, b: any) => place(a) - place(b));
const top = sorted.filter((c: any) => c.of.some((h: string) => led.has(h)));
const rest = sorted.filter((c: any) => !top.includes(c));
const cards: any[] = [...top];
while (rest.length) {
  const last = cards.slice(-2).map((c) => c.kind);
  const i = rest.slice(0, 9).findIndex((c: any) => !last.includes(c.kind));
  cards.push(...rest.splice(Math.max(0, i), 1));
}
const leads = Object.fromEntries((["Earrings", "Necklaces", "Bracelets", "Rings"] as const).map((k) => [k, leadsFor(k)]));
const index = {
  pieces: light,
  cards: cards.map((c) => {
    const words = [...new Set([...c.words, ...c.of.flatMap((h: string) => LIVE.get(h)!.occasions)])];
    return { key: c.key, name: c.name, kind: c.kind, of: c.of, words, each: c.each, age: Math.min(...c.of.map((h: string) => AGE.get(h)!)) };
  }),
  words: [...D.words, ...["Everyday", "Festive", "Wedding"].map((key) => ({ key, label: key, group: "occasion" }))],
  marks: at(D.marks),
  model: at(D.model),
  wide: WIDE,
  leads,
  made: NEW["p/made.webp"], press: NEW["p/press.webp"], chain: NEW["p/chain-thumb.webp"],
};
writeFileSync(DATA + "index.json", JSON.stringify(index));
/* The pieces of each collection page that is not simply a kind of pieces, by their place in the list; none where it holds them all. */
const no = new Map(light.map((p: any, i: number) => [p.handle, i]));
writeFileSync(DATA + "landings.json", JSON.stringify(Object.fromEntries(Object.entries(LANDS).filter(([, of]) => of.length < light.length).map(([slug, of]) => [slug, of.map((h) => no.get(h)!).sort((a, b) => a - b)]))));
/* The shop's own filter reads the same words from its pieces: any that differ are said here. */
for (const c of index.cards) {
  const said = (w: string) => D.words.some((x: any) => x.key === w && x.group !== "price");
  const mine = new Set<string>(c.words.filter(said)), its = new Set<string>(c.of.flatMap((h: string) => LIVE.get(h)!.words.filter(said)));
  const a = [...mine].filter((w) => !its.has(w)), b = [...its].filter((w) => !mine.has(w));
  if (a.length || b.length) console.log("words", c.key, "only here", a, "only in the shop", b);
}
/* For the bag: what goes with each piece, the closest first, of every place one after the other. */
const PLACES = ["ear", "neck", "hand", "ring"];
const ideas = Object.fromEntries(Object.entries(KIN as Record<string, any>).map(([k, of]) => {
  const all = PLACES.flatMap((p) => ((of[p] ?? []) as string[]).filter((x) => {
    const h = x.replace(/^[=+]/, "").split("~")[0];
    return !(by.get(h) as any)?.choice?.some((c: any) => c.name === "Size");
  }).map((x, i) => ({ x, i, tie: x[0] === "=" ? 2 : x[0] === "+" ? 1 : 0 })));
  return [k, all.sort((a, b) => b.tie - a.tie || a.i - b.i).slice(0, 14).map(({ x }) => x)];
}).filter(([, l]) => l.length));
writeFileSync(DATA + "ideas.json", JSON.stringify(ideas));
/* What customers wrote, and the shop's films with their stills. */
writeFileSync(DATA + "told.json", JSON.stringify({ reviews: at(D.reviews), reels: at(D.reels.map((r: any, i: number) => ({ place: i + 1, cover: r.cover, of: r.of }))) }));
const { gzipSync } = await import("node:zlib");
const gz = (f: string) => { const b = readFileSync(f); return `${f.split("/").pop()} ${(b.length / 1024).toFixed(0)} KB, ${(gzipSync(b).length / 1024).toFixed(1)} KB sent`; };
console.log(pages.size, "pages", (raw / 1024).toFixed(0), "KB in all;", gz(DATA + "index.json"), "|", gz(DATA + "ideas.json"), "|", gz(DATA + "told.json"));
console.log(cards.slice(0, 24).map((c) => c.key).join(", "));
const big = readdirSync(PAGES).map((f) => [readFileSync(PAGES + f).length, f] as const).sort((a, b) => b[0] - a[0]);
console.log(big.slice(0, 4), big[100]);
