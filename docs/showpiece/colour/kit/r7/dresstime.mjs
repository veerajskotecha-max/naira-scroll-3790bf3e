/* node r7/dresstime.mjs   how long it takes to place the three on her, and the names of the poster */
import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { dress, posterOf } from "./dress.mjs";
const d = JSON.parse(readFileSync("app2/src/colour.json", "utf8"));
const of = (h) => d.find((p) => p.handle === h).her;
const sets = [];
for (const n of ["serpentine-whisper-chain", "pearl-legacy-necklace", "duo-link-necklace", "bow-pear-drop-necklace", "v-bar-teardrop-necklace"]) for (const e of ["bold-dome-huggies", "petite-bow-studs"]) for (const h of ["navy-baguette-bracelet", "molten-panel-bracelet", "kiss-knot-bangle", "lilac-papillon-ring"]) sets.push([n, e, h]);
const run = () => sets.map(([n, e, h]) => {
  const t = performance.now();
  let sit, tries = 0;
  for (const air of [128, 60, 0]) { tries++; if ((sit = dress(of(n).bust, of(n).ar, of(e).lobe, of(h).arm, 390, 620, 46, air))) break; }
  const a = performance.now();
  const p = sit && posterOf(sit, [["DOME", 2.9], ["WHISPER", 4.4], ["NAVY", 2.7]], 390, 844, 574, false);
  return [a - t, performance.now() - a, tries, n, h, !!p];
});
run();
const r = run().sort((a, b) => b[0] - a[0]);
for (const x of r.slice(0, 6)) console.log(x[0].toFixed(0), "ms to place,", x[1].toFixed(0), "ms for the names, tries", x[2], x[3], x[4]);
console.log("middle", r[r.length >> 1][0].toFixed(0), "ms;", r.map((x) => x[1]).sort((a, b) => b - a)[0].toFixed(0), "ms the slowest names");
