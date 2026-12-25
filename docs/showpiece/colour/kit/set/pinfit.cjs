/* node set/pinfit.cjs [port] : at every width from 320 to 430, every month's date heading fits, and the page is no wider than the screen */
const { chromium } = require("playwright");
const port = process.argv[2] || "4811";
(async () => {
  const b = await chromium.launch();
  const bad = [];
  let least = 1e9;
  for (const w of [320, 344, 360, 375, 390, 412, 430]) {
    const c = await b.newContext({ viewport: { width: w, height: 700 }, isMobile: true, hasTouch: true });
    const p = await c.newPage();
    for (const now of ["2026-12-25", "2027-05-26", "2027-09-24", "2027-11-24", "2027-02-20", "2027-08-26"]) {
      await p.clock.setFixedTime(new Date(now + "T10:00:00Z"));
      await p.goto("about:blank");
      await p.goto(`http://127.0.0.1:${port}/#navy-baguette-bracelet`);
      await p.waitForSelector(".cl-pin input", { state: "attached" });
      const box = p.locator(".cl-pin input").first();
      await box.fill("781001");
      const r = await p.evaluate(() => { const e = document.querySelector(".cl-rows .cl-big"); const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(); return { say: e.textContent, right: q.right, w: innerWidth, page: document.documentElement.scrollWidth, size: getComputedStyle(e).fontSize }; });
      least = Math.min(least, r.w - r.right);
      if (r.right > r.w - 8 || r.page > r.w) bad.push([w, now, r]);
    }
    await c.close();
  }
  await b.close();
  console.log("least room at the right", least.toFixed(1), bad.length ? "BAD " + JSON.stringify(bad.slice(0, 4)) : "all fit");
})();
