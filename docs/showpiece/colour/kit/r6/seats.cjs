/* node r6/seats.cjs : every earring with every necklace and every bracelet or ring, in the box of several phones. How many sit well, and how long it takes to work out. */
const esbuild = require("../app2/node_modules/esbuild");
const path = require("path");
const src = path.resolve(__dirname, "../../next/src/components/colour/dress.ts");
const code = esbuild.buildSync({ entryPoints: [src], bundle: true, format: "cjs", write: false, platform: "node" }).outputFiles[0].text;
const m = { exports: {} };
new Function("module", "exports", "require", code)(m, m.exports, require);
const { dress } = m.exports;
const all = require("../app2/src/colour.json");
const ears = all.filter((p) => p.her.lobe);
const necks = all.filter((p) => p.her.bust);
const arms = all.filter((p) => p.her.arm);
const BOX = { "390x844": [390, 625, 46], "393x700 in-app": [393, 481, 46], "360x640": [360, 433, 46], "412x915": [412, 690, 46], "375x553 short": [375, 346, 46] };
const show = process.argv[2];
for (const [name, [W, H, foot]] of Object.entries(BOX)) {
  let ok = 0, narrow = 0, none = 0, tight = 0, worst = 0, sum = 0;
  const bad = {};
  for (const n of necks)
    for (const a of arms)
      for (const e of ears) {
        const t = process.hrtime.bigint();
        const s = dress(n.her.bust, n.her.ar, e.her.lobe, a.her.arm, W, H, foot, 34);
        const ms = Number(process.hrtime.bigint() - t) / 1e6;
        worst = Math.max(worst, ms);
        sum += ms;
        const key = n.key + " + " + a.key;
        if (!s) { none++; bad[key] = (bad[key] ?? 0) + 1; continue; }
        ok++;
        if (s.sides) { narrow++; bad[key + " (narrow)"] = (bad[key + " (narrow)"] ?? 0) + 1; }
        if (s.low !== undefined && s.low > H - foot - 20) tight++;
      }
  console.log(name.padEnd(16), "sit", ok, "| narrower than the screen", narrow, "| not at all", none, "| in the shade", tight, "| ms: mean", (sum / (ok + none)).toFixed(1), "worst", worst.toFixed(0));
  if (show) console.log("   ", Object.entries(bad).slice(0, 40).map(([k, v]) => `${k} ×${v}`).join("; "));
}
