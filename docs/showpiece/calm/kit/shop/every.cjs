/* Every product page as a phone shows it: its first screen and the whole page, and what is wrong with it (pictures that do not load, text that is cut or lies over other text, anything wider than the screen).
   AT=4843 node every.cjs <out folder> [<handle>…] */
const { chromium } = require("playwright"); const { start } = require("./lib.cjs"); const fs = require("fs");
(async () => {
  const [out, ...some] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const P = JSON.parse(fs.readFileSync("S/quick/src/data/calm/index.json", "utf8")).pieces;
  const names = some.length ? some : (Array.isArray(P) ? P.map((p) => p.handle) : Object.keys(P)); const todo = [...names], got = {}; const browser = await chromium.launch(); const [w, h] = [390, 664];
  const one = async () => { for (let n; (n = todo.shift()); ) { const { page, errors, go, close } = await start(w, h, { browser }); const lost = [];
    page.on("response", (r) => { if (r.status() >= 400 && /127\.0\.0\.1|nairaflore/.test(r.url())) lost.push(`${r.status()} ${r.url().slice(-70)}`); });
    try { await go(`/jewellery/${n}`); await page.waitForTimeout(900); await page.screenshot({ path: `${out}/${n}-1.jpg`, type: "jpeg", quality: 82 });
      const H = await page.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += h * 0.8) { await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(70); } await page.waitForTimeout(350);
      got[n] = await page.evaluate(() => { const bad = [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getAttribute("src")).map((i) => i.src.slice(-60));
        const over = document.documentElement.scrollWidth - innerWidth; const main = document.querySelector("main"); const texts = [];
        const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT); for (let t; (t = walk.nextNode()); ) { if (!t.textContent.trim()) continue; const e = t.parentElement; const s = getComputedStyle(e); if (s.visibility === "hidden" || Number(s.opacity) === 0 || e.closest("[hidden], [inert], .ca-sr, [aria-hidden=true], .ca-slides, .ca-row, .ca-reels, .ca-more")) continue; const r = document.createRange(); r.selectNodeContents(t); for (const b of r.getClientRects()) if (b.width > 3 && b.height > 6) texts.push({ t: t.textContent.trim().slice(0, 34), l: b.left, r: b.right, y: b.top + scrollY, b: b.bottom + scrollY, e }); }
        const cut = texts.filter((x) => x.l < -1 || x.r > innerWidth + 1).map((x) => x.t); const lie = []; for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < Math.min(texts.length, i + 40); j++) { const a = texts[i], c = texts[j]; if (a.e === c.e || a.e.contains(c.e) || c.e.contains(a.e)) continue; const x = Math.min(a.r, c.r) - Math.max(a.l, c.l), y = Math.min(a.b, c.b) - Math.max(a.y, c.y); if (x > 3 && y > 5) lie.push(`${a.t} / ${c.t}`); }
        return { bad, over, cut: [...new Set(cut)].slice(0, 4), lie: [...new Set(lie)].slice(0, 4), H: document.documentElement.scrollHeight }; });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" })); await page.waitForTimeout(150); await page.addStyleTag({ content: ".ca-head{position:absolute!important}.ca-dock{display:none!important}" });
      await page.screenshot({ path: `${out}/${n}-all.jpg`, type: "jpeg", quality: 78, fullPage: true }); got[n].errors = [...new Set(errors)].slice(0, 3); got[n].lost = lost.slice(0, 3);
    } catch (e) { got[n] = { stopped: String(e).slice(0, 160) }; } await close(); if (Object.keys(got).length % 25 === 0) console.log(Object.keys(got).length, "of", names.length); } };
  await Promise.all([one(), one(), one()]); await browser.close(); fs.writeFileSync(`${out}/found.json`, JSON.stringify(got));
  const look = Object.entries(got).filter(([, g]) => g.stopped || g.bad?.length || g.over > 0 || g.cut?.length || g.lie?.length || g.errors?.length || g.lost?.length); console.log(names.length, "pages,", look.length, "to look at"); look.slice(0, 40).forEach(([n, g]) => console.log(n, JSON.stringify(g).slice(0, 260))); console.log("done");
})().catch((e) => { console.log("BROKE", e.message.slice(0, 300)); process.exit(1); });
