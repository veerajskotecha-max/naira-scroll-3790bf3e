/* node -r ./r7/swift.cjs r8/cardfit.cjs [port] : in the bag with two pieces, is every offered card's text whole, at five widths, on every page? */
const { chromium } = require("playwright");
const fs = require("fs");
const port = process.argv[2] || "4813";
const pages = JSON.parse(fs.readFileSync("app2/src/colour.json", "utf8")).filter((p) => p.jewel).map((p) => p.handle);
const jobs = [];
for (const [w, h] of [[320, 568], [344, 700], [360, 640], [375, 667], [390, 844]]) for (const n of ["navy-baguette-bracelet", "bold-dome-huggies", "pearl-legacy-necklace", "lilac-papillon-ring", "kiss-knot-bangle"]) jobs.push([w, h, n]);
(async () => {
  const b = await chromium.launch();
  const bad = []; let seen = 0;
  const run = async () => {
    for (let j = jobs.shift(); j; j = jobs.shift()) {
      const [w, h, n] = j;
      const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
      const p = await c.newPage();
      p.on("pageerror", (e) => bad.push(n + " " + e.message));
      await p.goto(`http://127.0.0.1:${port}/#${n}`);
      await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(600);
      await p.tap(".cl-dock .cl-buy"); await p.waitForTimeout(1600);
      for (const two of [0, 1]) {
        const r = await p.evaluate(() => [...document.querySelectorAll(".cl-ideas li button")].map((e) => {
          const box = e.getBoundingClientRect(), say = e.querySelector(".cl-ideas__say"), g = document.createRange();
          g.selectNodeContents(say); const t = g.getBoundingClientRect(); const take = e.querySelector(".cl-take").getBoundingClientRect();
          return { name: say.firstChild.textContent, up: +(t.top - box.top).toFixed(1), down: +(box.bottom - t.bottom).toFixed(1), side: +(take.left - t.right).toFixed(1), flat: !!e.closest("[data-flat]") };
        }));
        for (const x of r) { seen++; if (x.up < 1 || x.down < 1 || (x.flat && x.side < 0)) bad.push(`${w} ${n} ${two + 1}: ${JSON.stringify(x)}`); }
        if (!two) { await p.locator(".cl-ideas li button").first().tap(); await p.waitForTimeout(2200); }
      }
      await c.close();
    }
  };
  await Promise.all([run(), run(), run()]);
  await b.close();
  console.log(seen, "cards;", bad.length ? "BAD " + bad.length + "\n" + bad.slice(0, 12).join("\n") : "every text whole");
})();
