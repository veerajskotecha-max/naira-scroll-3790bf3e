/* node parts.cjs <out.jpg> <w> <h> <handle> <dpr> <what>…   crops of single parts at rest: count, real, quote, four, strips0..2 (picked strips), bag1..3 */
const { chromium } = require("playwright");
const fs = require("fs");
const [out, w, h, handle, dpr, ...what] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  const bad = [];
  p.on("pageerror", (e) => bad.push(e.message));
  const go = async () => {
    await p.goto("about:blank");
    await p.goto(`${process.env.URL || "http://127.0.0.1:4813/"}#${handle}`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.waitForTimeout(1500);
  };
  const shot = (n) => p.screenshot({ path: `${out}-${n}.jpg`, type: "jpeg", quality: 90 });
  const SEL = { count: ".cl-count", real: ".cl-real", quote: ".cl-quote", four: ".cl-know", said: ".cl-said" };
  for (const n of what) {
    await go();
    if (SEL[n]) {
      await p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); window.scrollTo(0, scrollY + r.top - 40); }, SEL[n]);
      await p.waitForTimeout(4300);
    } else {
      const many = +n.slice(-1);
      await p.evaluate((v) => window.scrollTo(0, v), 1.66 * h);
      await p.waitForTimeout(1800);
      const s = await p.evaluate(() => [...document.querySelectorAll(".cl-slot:not([data-own])")].map((x) => { const r = x.getBoundingClientRect(); return [r.x + r.width * 0.4, r.y + r.height * 0.35]; }));
      for (let i = 0; i < many - (n.startsWith("bag") ? 1 : 0); i++) { await p.touchscreen.tap(...s[i]); await p.waitForTimeout(1300); }
      if (n.startsWith("bag")) { await p.tap(".cl-buy"); await p.waitForTimeout(2000); }
    }
    await shot(n);
  }
  await b.close();
  console.log(bad.length ? bad : "no errors");
})();
