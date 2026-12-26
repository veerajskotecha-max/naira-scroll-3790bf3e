/* node r7/ruler.cjs <out.jpg> <w>x<h> <handles|all> [port] [scale] [columns]   the ruler of each page with its facts pinned, cut from the page; and what runs into what */
const { chromium } = require("playwright"); const { execFileSync } = require("child_process");
const all = "navy-baguette-bracelet,crystal-baguette-bracelet-silver,emerald-carre-bracelet,kiss-knot-bangle,molten-panel-bracelet,lilac-papillon-ring,bold-dome-huggies,petite-bow-studs,prism-pear-drop-hoops,monochrome-enamel-hoops,bold-nocturne-drops,heart-solitaire-huggies,emerald-deco-hoops,pearl-legacy-necklace,two-tone-heart-snake-chain";
const [out, size, which, port = "4813", scale = "1.5", columns = "5"] = process.argv.slice(2); const [w, h] = size.split("x").map(Number);
(async () => {
  const b = await chromium.launch(); const files = [];
  for (const handle of (which === "all" ? all : which).split(",")) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +scale, isMobile: true, hasTouch: true }); const p = await c.newPage(); const bad = []; p.on("pageerror", (e) => bad.push(e.message));
    await p.goto(`http://127.0.0.1:${port}/#${handle}`); await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(500);
    await p.evaluate(() => { const r = document.querySelector(".cl-ruler"); scrollTo({ top: r.getBoundingClientRect().bottom + scrollY - innerHeight * 0.8, behavior: "instant" }); }); await p.waitForTimeout(1900);
    const said = await p.evaluate(() => {
      const R = (e) => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()].map((q) => [q.left, q.top, q.right, q.bottom]); };
      const boxes = [...document.querySelectorAll(".cl-pins span, .cl-real__figure .cl-big, .cl-real__figure small, .cl-real__say, .cl-ruler ol li")].filter((e) => getComputedStyle(e).visibility !== "hidden").map((e) => ({ t: e.textContent.slice(0, 26), r: R(e) }));
      const bad = [];
      for (let i = 0; i < boxes.length; i++) { for (const r of boxes[i].r) if (r[0] < 8 || r[2] > innerWidth - 7) bad.push(`off the page: ${boxes[i].t} ${r[0].toFixed(0)}-${r[2].toFixed(0)}`);
        for (let j = i + 1; j < boxes.length; j++) if (boxes[i].r.some((a) => boxes[j].r.some((q) => a[0] < q[2] - 1 && q[0] < a[2] - 1 && a[1] < q[3] - 3 && q[1] < a[3] - 3))) bad.push(`"${boxes[i].t}" on "${boxes[j].t}"`); }
      const s = document.querySelector(".cl-real__figure").getBoundingClientRect(), e = document.querySelector(".cl-real__say").getBoundingClientRect(); return { bad, top: s.top, foot: e.bottom, lines: [...document.querySelectorAll(".cl-pins span")].map((q) => Math.round(q.offsetHeight / 19)) };
    });
    const top = Math.max(0, said.top - 14); const f = `${out}.${files.length}.png`; await p.screenshot({ path: f, clip: { x: 0, y: top, width: w, height: Math.min(h - 76, said.foot + 10) - top } }); files.push(f);
    console.log(handle.padEnd(34), said.lines.join(" "), [...said.bad, ...bad].join("; ") || "clear"); await c.close();
  }
  await b.close(); execFileSync("python3", ["r7/grid.py", out, columns, ...files], { stdio: "inherit" });
})();
