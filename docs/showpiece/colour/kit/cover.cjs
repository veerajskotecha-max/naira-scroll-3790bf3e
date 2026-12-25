/* node cover.cjs [port] [handle,...]   does the painted ground reach the edges of the screen, on fourteen shapes of screen? Says where it does not, in pixels, and how far the picture would have to go on. */
const { chromium } = require("playwright"); const fs = require("fs");
const [port = "4811", only] = process.argv.slice(2);
const D = JSON.parse(fs.readFileSync("app2/src/colour.json")).filter((d) => d.word && (!only || only.split(",").includes(d.key)));
const sizes = [[360, 560], [360, 600], [360, 640], [360, 720], [360, 800], [375, 560], [375, 667], [390, 620], [390, 700], [390, 844], [412, 640], [412, 760], [430, 700], [430, 932]];
(async () => {
  const b = await chromium.launch(); const q = [...D]; const say = []; let errors = 0;
  await Promise.all([0, 1, 2].map(async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await c.newPage(); p.on("pageerror", () => errors++);
    while (q.length) {
      const d = q.shift(); const bad = [];
      for (const [w, h] of sizes) {
        await p.setViewportSize({ width: w, height: h }); await p.goto("about:blank"); await p.goto(`http://127.0.0.1:${port}/#${d.handle ?? d.key}`, { waitUntil: "load" });
        await p.waitForSelector(".cl-stage[data-awake]", { timeout: 8000 }).catch(() => {}); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
        const r = await p.evaluate(([W, H]) => {
          const s = document.querySelector(".cl-sheet:last-child .cl-set"); if (!s) return null; const r = s.getBoundingClientRect(); const f = 0.03 * r.width;
          return { l: Math.round(r.left + f), r: Math.round(W - (r.right - f)), t: Math.round(r.top), b: Math.round(H - r.bottom) };
        }, [w, h]);
        if (!r) { bad.push(`${w}x${h} no ground`); break; }
        const e = Object.entries(r).filter(([, v]) => v > 0); if (e.length) bad.push(`${w}x${h} ${e.map(([k, v]) => k + v).join(" ")}`);
      }
      say.push(`${d.key.padEnd(30)} ${bad.length ? bad.join(", ") : "covers all"}`);
    }
  }));
  await b.close(); console.log(say.sort().join("\n")); console.log(errors, "errors");
})();
