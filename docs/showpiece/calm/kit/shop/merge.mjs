/* The trial's data as its page puts it together (app3/src/Trial.tsx), written down once for the shop. */
import fs from "node:fs";
const R = (f) => JSON.parse(fs.readFileSync(`app3/src/${f}.json`, "utf8"));
const [data, rest, further, shop, lay, runs, worn] = ["calm", "more", "also", "shop", "lay", "runs", "worn"].map(R);
const first = new Map(data.map((p) => [p.handle, p]));
const rings = new Set(shop.cards.filter((c) => c.kind === "Rings").flatMap((c) => c.of));
const all = rest
  .map((p) => {
    const was = first.get(p.handle);
    if (!was) return p;
    return was.jewel ? { ...was, ...p, her: { ...was.her, ...p.her } } : { ...p, whole: was.whole, her: { ...was.her, near: p.her.near, tall: p.her.tall, in: p.her.in, fx: p.her.fx, fy: p.her.fy } };
  })
  .map((p) => ({ ...p, place: rings.has(p.handle) ? "ring" : p.place, her: { ...p.her, lay: lay[p.handle], ear: lay[`${p.handle}/ear`] } }))
  .map((p) => {
    const of = worn[p.handle];
    const inIt = (o) => {
      const as = { ...o, ...of[o.say] };
      return as.her ? { ...as, her: { ...as.her, lay: lay[`${p.handle}~${o.say}`] } } : as;
    };
    return of && p.choice ? { ...p, choice: p.choice.map((c) => ({ ...c, of: c.of.map((o) => (of[o.say] && c.name !== "Size" ? inIt(o) : o)) })) } : p;
  })
  .map((p) => ({ ...p, photos: [...(p.photos ?? []), ...(further[p.handle] ?? []), ...further[""]].map((f) => (runs[f.src] ? { ...f, run: runs[f.src] } : f)) }));
fs.writeFileSync("ship/merged.json", JSON.stringify({ all, cards: shop.cards, words: shop.words, marks: shop.marks, model: { photo: lay["/her"], hand: lay["/hand"] }, reels: R("reels"), reviews: R("reviews") }));
const keys = {};
all.forEach((p) => Object.entries(p).forEach(([k, v]) => v !== undefined && (keys[k] = (keys[k] ?? 0) + 1)));
console.log(all.length, keys);
const her = {};
all.forEach((p) => Object.entries(p.her).forEach(([k, v]) => v !== undefined && (her[k] = (her[k] ?? 0) + 1)));
console.log("her", her);
const opt = {};
all.forEach((p) => p.choice?.forEach((c) => c.of.forEach((o) => Object.entries(o).forEach(([k, v]) => v !== undefined && (opt[k] = (opt[k] ?? 0) + 1)))));
console.log("option", opt);
