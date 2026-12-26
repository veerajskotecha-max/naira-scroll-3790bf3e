/* node sweep.cjs <width> <height> <part> <of> [pictures] : the first screen of every piece: errors, missing photos, anything too wide or cut off */
const { chromium } = require("playwright"); const fs = require("fs");
const [w, h, part, of, pics] = [+process.argv[2], +process.argv[3], +process.argv[4], +process.argv[5], process.argv[6]]; const AT = process.env.AT || 4820;
const hs = JSON.parse(fs.readFileSync("../all/order.json")).map((x, i) => [x, i]).filter(([, i]) => i % of === part);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: .5, hasTouch: true, isMobile: true }); let bad = 0; const say = (...a) => { bad++; console.log(...a); };
  const p = await c.newPage(); let now = ""; p.on("pageerror", (e) => say(now, "ERROR", String(e).slice(0, 160))); p.on("requestfailed", (r) => /webp/.test(r.url()) && !/ABORTED/.test(r.failure().errorText) && say(now, "missing", r.url())); p.on("response", (r) => r.status() >= 400 && say(now, r.status(), r.url()));
  await p.goto(`http://127.0.0.1:${AT}/`); await p.waitForTimeout(500);
  for (const [x, i] of hs) {
    now = x; await p.evaluate((x) => { location.hash = x; }, x);
    try { await p.waitForFunction((x) => location.hash === "#" + x && document.querySelector(".ca-jewel[data-in]"), x, { timeout: 4000 }); } catch { say(x, "its photo does not come"); }
    await p.waitForTimeout(pics ? 560 : 60);
    const r = await p.evaluate(() => { const o = []; const W = innerWidth, H = innerHeight; if (document.documentElement.scrollWidth > W) o.push("wider than the screen " + document.documentElement.scrollWidth);
      const f = document.querySelector(".ca-first__foot"), q = f.getBoundingClientRect(); if (q.bottom > H - 20) o.push("foot ends at " + Math.round(q.bottom));
      const j = document.querySelector(".ca-jewel").getBoundingClientRect(); if (j.height < 200) o.push("room for the piece only " + Math.round(j.height));
      for (const e of f.querySelectorAll("button,p,h1,span,small,a")) { const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > W + 1)) o.push("cut off: " + e.textContent.slice(0, 40)); }
      const t = document.body.innerText; if (/undefined|NaN|null|TODO|to be confirmed/i.test(t)) o.push("strange word: " + t.match(/.{0,30}(undefined|NaN|null|TODO|to be confirmed).{0,20}/i)[0]);
      return o; });
    r.forEach((m) => say(x, m)); if (pics) await p.screenshot({ path: `s/g/w/${i}.png` });
  }
  console.log(`${w} part ${part}: ${hs.length} pieces, ${bad} findings`); await b.close();
})();
