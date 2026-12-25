/* node poses.cjs [handles]   how every piece stands on nine shapes of screen, from short and wide to tall and narrow: which part of its photo the screen shows -> poses.json */
const { chromium } = require("playwright"); const fs = require("fs");
const D = JSON.parse(fs.readFileSync("app2/src/colour.json")).filter((d) => d.word);
const only = process.argv[2] ? process.argv[2].split(",") : null;
(async () => {
  const b = await chromium.launch(); const o = fs.existsSync("poses.json") ? JSON.parse(fs.readFileSync("poses.json")) : {};
  const sizes = [[360, 640], [390, 844], [430, 932], [390, 664], [360, 560], [375, 560], [390, 620], [412, 640], [360, 800]]; const queue = D.filter((d) => !only || only.includes(d.key));
  await Promise.all([0, 1, 2].map(async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await c.newPage();
    while (queue.length) {
      const d = queue.shift(); const all = []; 
      for (const [w, h] of sizes) {
        await p.setViewportSize({ width: w, height: h }); await p.goto("about:blank"); await p.goto(`http://127.0.0.1:4813/#${d.handle ?? d.key}`, { waitUntil: "load" });
        await p.waitForSelector(".cl-stage[data-awake]", { timeout: 8000 }).catch(() => {}); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(350);
        all.push(await p.evaluate(([W, H]) => {
          const j = [...document.querySelectorAll(".cl-sheet .cl-jewel")].pop(); const m = new DOMMatrix(getComputedStyle(j).transform).inverse(); const [w, ar] = [j.offsetWidth, j.offsetHeight / j.offsetWidth];
          const q = [[0, 0], [W, 0], [W, H], [0, H]].map(([x, y]) => { const r = m.transformPoint(new DOMPoint(x, y)); return [r.x / w, r.y / (w * ar)]; });
          const word = [...document.querySelectorAll(".cl-word__line")].map((l) => { const s = l.firstElementChild, fs = parseFloat(l.style.fontSize), t = parseFloat(l.style.top); return [14, t + fs * (0.779 - 0.698), 14 + s.offsetWidth, t + fs * 0.779]; });
          const at = (x, y) => { const r = m.transformPoint(new DOMPoint(x, y)); return [+(r.x / w).toFixed(4), +(r.y / (w * ar)).toFixed(4)]; };
          return { W, H, w: +(w / W).toFixed(3), x: [Math.min(...q.map((a) => a[0])), Math.max(...q.map((a) => a[0]))], y: [Math.min(...q.map((a) => a[1])), Math.max(...q.map((a) => a[1]))], word: word.map((b) => [at(b[0], b[1]), at(b[2], b[1]), at(b[2], b[3]), at(b[0], b[3])]) };
        }, [w, h]));
      }
      o[d.key] = all;
    }
  }));
  await b.close(); fs.writeFileSync("poses.json", JSON.stringify(o));
  for (const [k, a] of Object.entries(o)) console.log(k, a.map((r) => `${r.W}x${r.H} w${r.w} x${r.x.map((v) => v.toFixed(2))} y${r.y.map((v) => v.toFixed(2))}`).join("  "));
})();
