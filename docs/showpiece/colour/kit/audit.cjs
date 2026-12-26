/* audit.cjs <out> <w> <h> <handle> [port]: every word against what is really behind it, text sizes, tap sizes, sideways scroll, in each state of a page. audit.py reads the result. */
const { chromium } = require("playwright");
const fs = require("fs");
const [out, w, h, handle, port = "4811"] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  p.setDefaultTimeout(5000);
  p.on("pageerror", (e) => console.log("ERR", handle, e.message.slice(0, 300)));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
  await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(2300);
  const H = +h;
  const state = async (name) => {
    const got = await p.evaluate(() => {
      const on = (e) => { const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0; };
      const shown = (e) => { for (let x = e; x; x = x.parentElement) if (!on(x)) return false; return true; };
      const alpha = (e) => { let a = 1; for (let x = e; x; x = x.parentElement) a *= +getComputedStyle(x).opacity; return a; };
      const top = document.querySelector(".cl-bag") || document.querySelector(".trial-list");
      const words = [];
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const t = walk.currentNode;
        const said = t.data.replace(/\s+/g, " ").trim();
        const e = t.parentElement;
        if (!said || !e || !shown(e) || (top && !top.contains(e))) continue;
        const r = document.createRange();
        r.selectNodeContents(t);
        for (const q of r.getClientRects()) {
          if (q.width < 3 || q.height < 3 || q.bottom < 0 || q.top > innerHeight || q.right < 0 || q.left > innerWidth) continue;
          const mid = document.elementsFromPoint(Math.min(innerWidth - 1, Math.max(0, q.left + q.width / 2)), Math.min(innerHeight - 1, Math.max(0, q.top + q.height / 2)));
          const cover = mid[0];
          if (cover && !cover.contains(e) && !e.contains(cover) && !["cl-slide", "cl-block", "cl-tile", "cl-stage"].some((k) => cover.closest("." + k)?.contains(e))) continue;
          const s = getComputedStyle(e);
          words.push({ said: said.slice(0, 44), cls: String(e.className.baseVal ?? e.className).split(" ")[0] || e.tagName + "<" + String(e.parentElement.className).split(" ")[0], x: q.left, y: q.top, w: q.width, h: q.height, size: parseFloat(s.fontSize), weight: +s.fontWeight, colour: s.color, alpha: alpha(e), off: !!e.closest("[disabled],[aria-hidden=true]") });
        }
      }
      const taps = [];
      for (const e of document.querySelectorAll("button,a,input,[role=radio]")) {
        if (e.disabled || !shown(e) || (top && !top.contains(e))) continue;
        const r = e.getBoundingClientRect();
        if (r.width === 0 || r.bottom < 0 || r.top > innerHeight) continue;
        const more = getComputedStyle(e, "::after");
        const grow = more.content !== "none" && more.position === "absolute" ? (k) => Math.max(0, -parseFloat(more[k]) || 0) : () => 0;
        if (r.width + grow("left") + grow("right") < 43.5 || r.height + grow("top") + grow("bottom") < 43.5) taps.push(`${(e.getAttribute("aria-label") || e.textContent || e.className).trim().slice(0, 40)} ${Math.round(r.width)}x${Math.round(r.height)}`);
      }
      return { words, taps, side: document.documentElement.scrollWidth - innerWidth };
    });
    const hide = await p.addStyleTag({ content: "*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-decoration-color:transparent!important;text-shadow:none!important;transition:none!important;caret-color:transparent!important}" });
    await p.waitForTimeout(60);
    await p.screenshot({ path: `${out}/${name}.png` });
    await hide.evaluate((e) => e.remove());
    fs.writeFileSync(`${out}/${name}.json`, JSON.stringify(got));
  };
  const at = async (y) => { await p.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y); await p.waitForTimeout(700); };
  await state("00-open");
  await at(H * 1.15); await state("01-her");
  await at(H * 1.66); await state("02-strips");
  const tap = async () => {
    const q = await p.evaluate(() => { const s = [...document.querySelectorAll(".cl-slot:not([data-own]) .cl-slide[data-now]:not([data-on])")][0]; if (!s) return null; const r = s.getBoundingClientRect(); return [r.x + r.width * 0.4, r.y + r.height * 0.35]; });
    if (q) await p.touchscreen.tap(...q);
    await p.waitForTimeout(1200);
  };
  await tap(); await state("03-two");
  await tap(); await state("04-three");
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  let n = 5;
  for (let y = H * 2.6; y < total - H * 0.6 && n < 14; y += H * 0.78) { await at(y); await p.waitForTimeout(500); await state(`${String(n++).padStart(2, "0")}-below`); }
  for (const f of await p.locator(".cl-fold h3 button").all()) await f.evaluate((e) => e.click());
  await p.locator(".cl-fold").first().evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 80)); await p.waitForTimeout(800); await state("20-folds");
  await at(total); await p.waitForTimeout(400); await state("21-end");
  await p.locator(".cl-dock .cl-buy").tap(); await p.waitForTimeout(1900); await state("30-bag");
  await p.evaluate(() => document.querySelector(".cl-bag__scroll").scrollTo(0, 9999)); await p.waitForTimeout(300); await state("31-more");
  await p.locator(".cl-ideas button").first().tap().catch(() => {}); await p.waitForTimeout(1300); await state("32-chain");
  await p.locator(".cl-buy--ink").tap(); await p.waitForTimeout(300); await state("33-asked");
  await p.locator(".cl-bag .cl-x").tap(); await p.waitForTimeout(700);
  await at(0); await state("40-open-held");
  await p.locator(".cl-head__btn").first().tap(); await p.waitForTimeout(1300); await state("50-menu");
  await b.close();
})();
