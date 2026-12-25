/* node wordrace.cjs   the big word when its lettering, or the small one, comes late */
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const tries = [["all quick", /nothing/, 0], ["Velista late", /Velista/, 1500], ["Jost late", /Jost/, 1500], ["both late", /woff2/, 1500], ["Velista after Jost 400", /Velista/, 300], ["Jost after Velista", /Jost/, 300]];
  for (const calm of [false, true])
    for (const [name, what, ms] of tries) {
      const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, ...(calm ? { reducedMotion: "reduce" } : {}) });
      const p = await c.newPage();
      await p.route("**/*.woff2", async (r) => { if (what.test(r.request().url())) await new Promise((k) => setTimeout(k, ms)); r.continue(); });
      const cdp = await c.newCDPSession(p);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
      await p.goto("http://127.0.0.1:4811/");
      await p.waitForTimeout(4000);
      console.log(calm ? "calm  " : "moving", name.padEnd(24), await p.evaluate(() => { const l = document.querySelector(".cl-word__line"); const f = document.querySelector(".cl-foot"); return `${l.style.fontSize} drawn ${Math.round(l.firstElementChild.getBoundingClientRect().width)} wide; foot at ${f?.offsetTop}`; }));
      await c.close();
    }
  await b.close();
})();
