/* node r7/ways2.cjs [port]   the names at the end of the page: each comes to rest, opens its own page, and Back returns to the very spot; the fold opens; nothing moves for those who asked for stillness; the page on a computer */
const { chromium } = require("playwright");
const port = process.argv[2] || "4813";
const out = "r7/ck/ways2";
const say = (ok, t) => console.log(ok ? "yes" : "NO ", t);
const phone = { isMobile: true, hasTouch: true };
const KINDS = [
  ["phone", { viewport: { width: 390, height: 844 }, ...phone }],
  ["small", { viewport: { width: 360, height: 640 }, ...phone }],
  ["still", { viewport: { width: 390, height: 844 }, ...phone, reducedMotion: "reduce" }],
  ["computer", { viewport: { width: 1280, height: 800 } }],
];

const look = (k) => {
  const e = document.querySelectorAll(".cl-way")[k];
  const at = (s) => new DOMMatrix(getComputedStyle(e.querySelector(s)).transform);
  const box = e.getBoundingClientRect();
  const name = e.querySelector(".cl-way__name").getBoundingClientRect();
  const say = [...e.querySelectorAll(".cl-way__say > *")].map((x) => x.getBoundingClientRect());
  const img = e.querySelector("img").getBoundingClientRect();
  return {
    still: Math.abs(at(".cl-way__jewel").e) < 0.6 && Math.abs(at(".cl-way__name").e) < 0.6,
    fits: name.left >= box.left + 10 && name.right <= box.right - 10,
    apart: say[0].right + 6 <= say[1].left,
    over: Math.round(say[0].top - img.bottom),
    title: e.querySelector("b").textContent,
    high: Math.round(box.height),
    side: document.documentElement.scrollWidth - innerWidth,
  };
};

const main = async () => {
  const b = await chromium.launch();
  const bad = [];
  for (const [name, o] of KINDS) {
    const c = await b.newContext({ ...o, deviceScaleFactor: 1 });
    const p = await c.newPage();
    p.on("pageerror", (e) => bad.push(`${name}: ${e.message}`));
    await p.goto(`http://127.0.0.1:${port}/#bold-dome-huggies`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.waitForTimeout(700);
    const n = await p.$$eval(".cl-way", (l) => l.length);
    let fine = 0;
    for (let i = 0; i < n; i++) {
      await p.evaluate((k) => {
        const e = document.querySelectorAll(".cl-way")[k];
        scrollTo({ top: e.getBoundingClientRect().bottom + scrollY - innerHeight + 90, behavior: "instant" });
      }, i);
      await p.waitForTimeout(900);
      const r = await p.evaluate(look, i);
      if (r.still && r.fits && r.apart && r.over >= 0 && r.side <= 0) fine++;
      else say(false, `${name} ${JSON.stringify(r)}`);
    }
    say(fine === n, `${name}: ${fine} of ${n} names rest, fit and stand clear`);
    await p.screenshot({ path: `${out}-${name}.png` });
    const y0 = await p.evaluate(() => scrollY);
    const last = (await p.$$(".cl-way"))[n - 1];
    const title = await last.$eval("b", (e) => e.textContent);
    if (o.hasTouch) await last.tap();
    else await last.click();
    await p.waitForTimeout(1900);
    const h1 = await p.$eval("h1", (e) => e.textContent);
    const y1 = await p.evaluate(() => scrollY);
    say(h1 === title && y1 === 0, `${name}: the last name opens "${title}" at its top`);
    await p.goBack();
    await p.waitForTimeout(1200);
    const y2 = await p.evaluate(() => scrollY);
    say(Math.abs(y2 - y0) < 3, `${name}: Back returns to the same spot`);
    const f = await p.$(".cl-fold button");
    await f.scrollIntoViewIfNeeded();
    await f.click();
    await p.waitForTimeout(500);
    const high = await p.$eval(".cl-fold__body", (e) => e.offsetHeight);
    say(high > 200, `${name}: every detail opens`);
    if (name === "phone") {
      await p.evaluate(() => {
        const e = document.querySelector(".cl-fold");
        scrollTo({ top: e.getBoundingClientRect().top + scrollY - 80, behavior: "instant" });
      });
      await p.waitForTimeout(500);
      await p.screenshot({ path: `${out}-fold.png` });
    }
    await c.close();
  }
  await b.close();
  console.log(bad.length ? bad : "no errors");
};
main();
