/* node round.cjs <out folder> <w> <h> <handle> [dpr]   every state of the page, the offers and the bag, one picture each, for fresh eyes */
const { chromium } = require("playwright");
const fs = require("fs");
const [out, w, h, handle, dpr = "2"] = process.argv.slice(2);
const [W, H] = [+w, +h];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +dpr, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const shot = async (n) => p.screenshot({ path: `${out}/${n}.jpg`, quality: 86, type: "jpeg" });
  const to = async (y, wait = 1300) => {
    await p.evaluate((v) => window.scrollTo(0, v), y);
    await p.waitForTimeout(wait);
  };
  const start = async () => {
    await p.goto("about:blank");
    await p.goto(`${process.env.URL || "http://127.0.0.1:4811/"}#${handle}`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(2400);
  };
  const spots = () => p.evaluate(() => [...document.querySelectorAll(".cl-slot:not([data-own])")].map((s) => { const r = s.getBoundingClientRect(); return [r.x + r.width * 0.4, r.y + r.height * 0.4]; }));
  const down = () => p.evaluate(() => document.querySelector(".cl-bag__scroll").scrollTo(0, 9999));
  const up = () => p.evaluate(() => document.querySelector(".cl-bag__scroll").scrollTo(0, 0));

  await start();
  await shot("01-first");
  await p.tap(".cl-buy");
  await p.waitForTimeout(1600);
  await shot("02-bag-with-one");
  await down();
  await p.waitForTimeout(400);
  await shot("03-bag-with-one-scrolled");
  const tile = await p.$$(".cl-ideas li button");
  if (tile[0]) {
    await tile[0].tap();
    await p.waitForTimeout(1300);
    await up();
    await p.waitForTimeout(500);
    await shot("04-bag-with-two");
  }

  await start();
  await to(0.5 * H);
  await shot("05-through-the-stone");
  await to(0.97 * H);
  await shot("06-her-in-colour");
  await to(1.2 * H);
  await shot("07-her");
  await to(1.45 * H);
  await shot("08-strips-arriving");
  await to(1.66 * H);
  await shot("09-strips");
  const s = await spots();
  await p.touchscreen.tap(...s[0]);
  await p.waitForTimeout(1600);
  await shot("10-one-picked");
  await p.touchscreen.tap(...s[1]);
  await p.waitForTimeout(1600);
  await shot("11-two-picked");
  await p.tap(".cl-buy");
  await p.waitForTimeout(2000);
  await shot("12-bag-with-three");
  await down();
  await p.waitForTimeout(400);
  await shot("13-bag-with-three-scrolled");
  for (let i = 0; i < 6 && !(await p.$(".cl-gift__won:not([aria-hidden])")); i++) {
    const t = await p.$$(".cl-ideas li button");
    if (!t.length) break;
    await t[0].tap();
    await p.waitForTimeout(1100);
  }
  await up();
  await p.waitForTimeout(700);
  await shot("14-bag-chain-earned");

  await start();
  const y0 = await p.evaluate(() => document.querySelector(".cl-story").getBoundingClientRect().top + scrollY);
  const end = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const dock = await p.evaluate(() => document.querySelector(".cl-dock").offsetHeight);
  let n = 0;
  for (let y = y0 - H * 0.35; ; y += H - dock - 30) {
    await to(Math.min(y, end), 900);
    await shot(`15-below-${String(n++).padStart(2, "0")}`);
    if (y >= end) break;
  }
  await to(0);
  await p.touchscreen.tap(W * 0.6, H * 0.45);
  await p.waitForTimeout(1000);
  await shot("16-photo-full-screen");
  await p.touchscreen.tap(W * 0.35, H * 0.5);
  await p.waitForTimeout(800);
  await shot("17-photo-closer");
  await p.tap(".cl-view .cl-x");
  await p.waitForTimeout(700);
  await p.tap(".cl-head__btn");
  await p.waitForTimeout(1300);
  await shot("18-menu");
  console.log(handle, errors.length ? errors : "no errors", fs.readdirSync(out).length, "pictures");
  await b.close();
})();
