/* Every page of the shop, looked at only: is it white, with the shop's one head and foot, and is anything of the former look still there?
   BASE=https://nairaflore.com node allwhite.cjs <w>x<h> <out folder> <path>…   (or AT=<port> for a build here) */
const { start } = require("./lib.cjs"); const { chromium } = require("playwright"); const fs = require("fs");
(async () => {
  const [size, out, ...list] = process.argv.slice(2); const [w, h] = size.split("x").map(Number); fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(); const todo = [...list], lines = {}; let odd = 0;
  const one = async () => { for (let path; (path = todo.shift()); ) {
    const { page: p, errors, close } = await start(w, h, { browser, calm: true }); const missing = [];
    p.on("response", (r) => { if (r.status() >= 400 && /nairaflore\.com|127\.0\.0\.1/.test(r.url())) missing.push(`${r.status()} ${r.url().slice(-80)}`); });
    const name = path.replace(/^\//, "").replace(/[^a-z0-9]+/gi, "-") || "home";
    try {
      await p.goto(`${process.env.BASE || `http://127.0.0.1:${process.env.AT}`}${path}`, { waitUntil: "domcontentloaded", timeout: 45000 });
      await p.waitForSelector("h1", { timeout: 15000 }).catch(() => errors.push("no h1")); await p.waitForTimeout(1500);
      await p.screenshot({ path: `${out}/${name}.png` });
      const tall = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < Math.min(tall, 9000); y += h * 0.85) { await p.evaluate((t) => scrollTo({ top: t, behavior: "instant" }), y); await p.waitForTimeout(80); }
      const r = await p.evaluate(() => {
        const of = (e) => getComputedStyle(e).backgroundColor, num = (c) => (c.match(/[\d.]+/g) || []).map(Number);
        const cream = {}; // grounds that are light but not white, and larger than a small mark
        for (const e of document.querySelectorAll("body, body *")) { const b = e.getBoundingClientRect(); if (b.width < 120 || b.height < 40) continue; const s = getComputedStyle(e);
          for (const c of [s.backgroundColor, ...(s.backgroundImage.match(/rgba?\([^)]*\)/g) || [])]) { const [a, g, z, o = 1] = num(c); if (a === undefined || o < 0.06) continue; const max = Math.max(a, g, z), min = Math.min(a, g, z); if (max > 200 && max - min > 5 && !e.closest("picture, figure, .ca-tile__photo, .ca-her, .ca-wear, .ca-reel__film") && !(e.tagName === "BUTTON" && max - min < 8)) cream[`${c} ${(e.className?.toString?.() || e.tagName).slice(0, 40)}`] = 1; } }
        const root = document.documentElement;
        return { at: location.pathname, h1: document.querySelector("h1")?.textContent.trim().slice(0, 44), ground: [of(root), of(document.body)].map((c) => num(c)[3] === 0 ? "none" : c).join(" / "), head: !!document.querySelector(".ca-head"), foot: !!document.querySelector(".ca-foot"),
          old: [...document.querySelectorAll("header, footer, nav")].filter((e) => !e.closest(".ca") && !e.closest("main") && e.getBoundingClientRect().height > 20).map((e) => e.tagName + "." + String(e.className).slice(0, 40)), cream: Object.keys(cream).slice(0, 4), over: root.scrollWidth - innerWidth,
          bad: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getAttribute("src")).map((i) => i.src.slice(-50)), program: [...document.scripts].map((s) => s.src).filter((s) => /assets\/index/.test(s)).map((s) => s.split("/").pop()).join() };
      });
      const white = r.head && r.foot && !r.old.length && !r.cream.length && /255, 255, 255/.test(r.ground);
      const right = white && r.over <= 0 && !r.bad.length && !errors.length && !missing.length; if (!right) odd++;
      lines[path] = `${right ? "white" : "LOOK "} ${path}${r.at !== path.split(/[?#]/)[0] ? ` → ${r.at}` : ""} | ${r.h1} | ${r.program}${right ? "" : " " + JSON.stringify({ ...r, errors: [...new Set(errors)].slice(0, 3), missing: missing.slice(0, 3) })}`;
    } catch (e) { odd++; lines[path] = `STOPPED ${path} ${String(e).slice(0, 160)}`; }
    await close(); } };
  await Promise.all([one(), one(), one(), one()]); await browser.close();
  for (const path of list) console.log(lines[path]); console.log(`${size}: ${list.length} pages, ${odd} to look at`);
})();
