/* node r7/seats2.mjs <w> <h of the box> <h of the screen> [necklaces]   as seats.mjs, for one size, with two earrings (a small stud, a long drop) */
import { readFileSync } from "node:fs";
import { dress, posterOf } from "./dress.mjs";
const [W, H, stage] = process.argv.slice(2, 5).map(Number);
const d = JSON.parse(readFileSync("app2/src/colour.json", "utf8"));
const necks = d.filter((p) => p.her?.bust && (!process.argv[5] || process.argv[5].split(",").includes(p.handle))), arms = d.filter((p) => p.her?.arm);
const ears = d.filter((p) => ["petite-bow-studs", "bold-nocturne-drops"].includes(p.handle));
const foot = 46;
/* The seven baguettes hang alike: one of them is enough. */
const skip = /^(rouge|pink|amethyst|noir|crystal)-/;
for (const a of necks) for (const h of arms.filter((x) => !skip.test(x.handle))) for (const e of ears) {
  const sit = [128, 60, 0].map((air) => dress(a.her.bust, a.her.ar, e.her.lobe, h.her.arm, W, H, foot, air)).find(Boolean);
  const what = [];
  if (!sit) what.push("NONE");
  else {
    if (sit.sides) what.push("far");
    const line = h.her.arm.line, L = sit.arm;
    let y0 = Infinity;
    line.forEach(([, , cut], i) => {
      const j = (i + 1) % line.length;
      if (!cut || !line[j][2]) return;
      for (let t = 0; t <= 1.001; t += 0.1) {
        const [x, y] = [L[i][0] + (L[j][0] - L[i][0]) * t, L[i][1] + (L[j][1] - L[i][1]) * t];
        if (x > 1 && x < W - 1 && y > 0) y0 = Math.min(y0, y);
      }
    });
    if (y0 < H) what.push(`end ${Math.round(H - y0)} over the foot`);
    if (!posterOf(sit, [["DOME", 2.9], ["WHISPER", 4.4], ["NAVY", 2.7]], W, stage, H - foot, false)) what.push("no poster");
  }
  if (what.length) console.log(a.handle, "+", h.handle, "+", e.handle, what.join("; "));
}
console.log("done", W, H);
