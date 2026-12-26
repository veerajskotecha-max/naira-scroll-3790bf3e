/* node r8/comb.mjs   whether every set a page offers can stand on her, at the sizes of common phones, and how long it takes */
import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { dress, posterOf } from "./dress.mjs";
const d = JSON.parse(readFileSync("app2/src/colour.json", "utf8"));
const by = new Map(d.map((p) => [p.handle, p]));
const PL = ["ear", "neck", "hand"];
const part = (p) => p.her.lobe ?? p.her.bust ?? p.her.arm;
const BOX = [[320, 568 - 76 - 128], [360, 640 - 76 - 116], [360, 740 - 76 - 122], [390, 664 - 76 - 118], [390, 844 - 76 - 122], [412, 915 - 76 - 126]];
let n = 0, none = 0, moved = 0; const bad = new Map(); let ms = 0, most = 0;
for (const page of d.filter((p) => p.jewel && (!p.family || p.handle.startsWith("navy")))) {
  const of = PL.map((pl) => (pl === page.place ? [page] : (page.with?.[pl] ?? []).map((h) => by.get(h)).filter((p) => p && part(p))));
  for (const [w, h] of BOX)
    for (const e of of[0]) for (const k of of[1]) for (const a of of[2]) {
      n++;
      const t = performance.now();
      const at = (air, eye) => dress(k.her.bust, k.her.ar, e.her.lobe, a.her.arm, w, h, 56, air, eye);
      const s = at(14) ?? at(0);
      const took = performance.now() - t; ms += took; most = Math.max(most, took);
      if (!s) { none++; const id = `${page.handle} ${w}x${h}`; bad.set(id, [...(bad.get(id) ?? []), `${e.key}/${k.key}/${a.key}`]); continue; }
      /* another earring with the camera where it is */
      const e2 = of[0][(of[0].indexOf(e) + 1) % of[0].length];
      const s2 = dress(k.her.bust, k.her.ar, e2.her.lobe, a.her.arm, w, h, 56, 14, s.eye) ?? dress(k.her.bust, k.her.ar, e2.her.lobe, a.her.arm, w, h, 56, 0, s.eye);
      if (!s2) moved++;
    }
}
console.log(n, "sets;", none, "cannot stand;", moved, "where the next earring moves the camera;", (ms / n).toFixed(2), "ms each, at most", most.toFixed(1));
for (const [k, v] of bad) console.log(k, v.length, v.slice(0, 5).join("  "));
