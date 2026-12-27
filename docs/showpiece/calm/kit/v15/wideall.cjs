// every product page on a wide screen: AT=4823 node r24/wideall.cjs <w> <h> <part> <of> : sideways overflow, errors, empty photographs, text wider than its box, buttons covered
const { chromium } = require("playwright"); const fs = require("fs"); const S = __dirname + "/../";
const [w, h, part, of] = process.argv.slice(2).map(Number);
(async () => {
  const H = [...new Set(["more", "calm"].flatMap((f) => JSON.parse(fs.readFileSync(S + "app3/src/" + f + ".json")).map((p) => p.handle)))].filter((_, i) => i % of === part);
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); const bad = []; let at = ""; p.on("pageerror", (e) => bad.push(at + ": " + e.message)); let n = 0; const odd = [];
  for (at of H) {
    await p.goto("about:blank"); await p.goto(`http://127.0.0.1:${process.env.AT || 4823}/#${at}`); await p.waitForSelector(".ca-shots", { timeout: 8000 }).catch(() => bad.push(at + ": no page")); await p.waitForTimeout(350); n++;
    const r = await p.evaluate(() => {
      const o = []; const d = document.documentElement; if (d.scrollWidth > innerWidth) o.push("sideways " + (d.scrollWidth - innerWidth));
      const li = [...document.querySelectorAll(".ca-shots > li")]; if (li.length < 2) o.push("photographs " + li.length);
      li.forEach((l, i) => { const m = l.querySelector("img"); if (i < 4 && m && m.complete && !m.naturalWidth) o.push("empty photo " + i); if (!m && l.dataset.of !== "stage") o.push("no picture " + i); });
      const side = document.querySelector(".ca-buying__side").getBoundingClientRect();
      for (const e of document.querySelectorAll(".ca-buying__side *")) { const r = e.getBoundingClientRect(); if (r.width && r.right > side.right + 1.5 && getComputedStyle(e).position !== "absolute" && !e.closest(".ca-sr, svg")) { o.push("out of the column: " + e.className + " " + (e.textContent || "").slice(0, 40)); break; } }
      const buy = [...document.querySelectorAll(".ca-buying__side .ca-buy")].pop(); if (buy) { const r = buy.getBoundingClientRect(); const y = r.top + r.height / 2; if (y > innerHeight - 8) o.push("button under the fold " + Math.round(r.bottom)); else if (!buy.contains(document.elementFromPoint(r.left + r.width / 2, y))) o.push("button covered"); } else o.push("no button");
      return o;
    });
    r.forEach((x) => bad.push(at + ": " + x));
  }
  console.log(`${w}×${h} part ${part}: ${n} pages, ${bad.length} findings`); bad.slice(0, 30).forEach((x) => console.log("  " + x)); await b.close();
})();
