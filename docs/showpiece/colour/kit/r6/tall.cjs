/* node r6/tall.cjs [out.jpg]: her in all three in a tall narrow box, as the bag could show her: how many combinations sit, how large; and eight of them drawn over their own colours */
const esbuild = require("../app2/node_modules/esbuild");
const path = require("path"), fs = require("fs");
const load = (f) => { const code = esbuild.buildSync({ entryPoints: [path.resolve(__dirname, "../../next/src/components/colour/" + f)], bundle: true, format: "cjs", write: false, platform: "node" }).outputFiles[0].text; const m = { exports: {} }; new Function("module", "exports", "require", code)(m, m.exports, require); return m.exports; };
const { dress, seated } = load("dress.ts");
const all = require("../app2/src/colour.json");
const [ears, necks, arms] = ["lobe", "bust", "arm"].map((k) => all.filter((p) => p.her[k]));
for (const [W, H] of [[195, 342], [195, 366], [205, 366], [215, 366], [195, 396], [180, 342], [187, 342], [234, 366]]) {
  let ok = 0, narrow = 0, none = 0; const ss = [];
  for (const n of necks) for (const a of arms) for (const e of ears) {
    const s = dress(n.her.bust, n.her.ar, e.her.lobe, a.her.arm, W, H, 0, 0);
    if (!s) { none++; continue; }
    ok++; ss.push(s.s); if (s.sides) narrow++;
  }
  ss.sort((a, b) => a - b);
  console.log(`${W}x${H}`.padEnd(9), "sit", ok, "none", none, "narrow", narrow, "dots/cm", [0, .1, .5, .9].map((q) => ss[Math.floor(q * (ss.length - 1))].toFixed(1)).join(" "));
}
const out = process.argv[2];
if (!out) process.exit();
(async () => {
  const { chromium } = require("playwright");
  const by = (h) => all.find((p) => p.handle === h || p.key === h);
  const T = [["bold-dome-huggies", "serpentine-whisper-chain", "navy"], ["petite-bow-studs", "bow-pear-drop-necklace", "silver"], ["emerald-deco-hoops", "duo-link-necklace", "emerald-carre-bracelet"], ["pearl-double-halo-studs", "pearl-legacy-necklace", "molten-panel-bracelet"], ["prism-pear-drop-hoops", "v-bar-teardrop-necklace", "amethyst"], ["heart-solitaire-huggies", "two-tone-heart-snake-chain", "kiss-knot-bangle"], ["bold-nocturne-drops", "clover-garland-necklace", "rouge"], ["monochrome-enamel-hoops", "serpentine-whisper-chain", "lilac-papillon-ring"]].map((t) => t.map((h) => by(h) || (console.log("no", h), ears[0])));
  const css = (o) => Object.entries(o).map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}:${typeof v === "number" ? v + "px" : v}`).join(";");
  const card = ([e, n, a]) => {
    const [W, H] = [+(process.env.PW || 205), 366];
    const s = dress(n.her.bust, n.her.ar, e.her.lobe, a.her.arm, W, H, 0, 0);
    const img = (src, st) => `<img src="${src}" style="position:absolute;left:0;top:0;${css(st)}">`;
    return `<div style="position:relative;width:390px;height:366px;overflow:hidden;font:15.5px/20px Jost">${[e, n, a].map((p) => `<div style="height:122px;background:${p.field};color:${p.light ? "#1A1614" : "#FBF3EC"};padding:26px 0 0 16px;box-sizing:border-box"><b style="font-weight:500;display:block;max-width:170px">${p.name}</b>₹${p.price}</div>`).join("")}${s ? `<div style="position:absolute;right:0;top:0;width:${W}px;height:${H}px;overflow:hidden">${img(n.her.on, seated(s.her))}${img(e.her.lobe.src, seated(s.ear))}${img(a.her.arm.src, seated(s.hand))}</div>` : "none"}</div>`;
  };
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 4 * 400, height: 2 * 376 }, deviceScaleFactor: 1.5 });
  await p.goto("http://127.0.0.1:4813/");
  await p.setContent(`<base href="http://127.0.0.1:4813/"><body style="margin:0;display:flex;flex-wrap:wrap;gap:10px;background:#f0f">${T.map(card).join("")}</body>`, { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  await p.screenshot({ path: out, type: "jpeg", quality: 90 });
  await b.close();
})();
