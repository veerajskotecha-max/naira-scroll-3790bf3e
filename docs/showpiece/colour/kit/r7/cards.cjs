/* node r7/cards.cjs <out.jpg> <w>x<h> [port]   where whole necklaces stand on cards: alone in the bag, among the offers there, and in the menu */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, size, port = "4813"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const bad = [];
  const files = [];
  const page = async (n) => {
    const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
    const p = await c.newPage();
    p.on("pageerror", (e) => bad.push(n + ": " + e.message));
    await p.goto(`http://127.0.0.1:${port}/#${n}`, { waitUntil: "load" });
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.waitForTimeout(700);
    return p;
  };
  const shot = async (p, n) => {
    const f = `${out}.${n}.png`;
    await p.screenshot({ path: f });
    files.push(f);
  };
  for (const n of ["two-tone-heart-snake-chain", "pearl-legacy-necklace"]) {
    const p = await page(n);
    await p.tap(".cl-dock .cl-go, .cl-dock button");
    await p.waitForTimeout(2600);
    await shot(p, n);
    await p.context().close();
  }
  const p = await page("navy-baguette-bracelet");
  await p.tap(".cl-head button");
  await p.waitForTimeout(1300);
  await shot(p, "menu");
  const list = await p.$(".cl-roll ul, .cl-roll");
  if (list) {
    await list.evaluate((e) => {
      const s = [e, ...e.querySelectorAll("*")].find((x) => x.scrollHeight > x.clientHeight + 40 && getComputedStyle(x).overflowY !== "visible");
      (s || e).scrollTop = 900;
    });
    await p.waitForTimeout(900);
    await shot(p, "menu2");
  }
  await p.context().close();
  const q = await page("bold-dome-huggies");
  await q.tap(".cl-dock .cl-go, .cl-dock button");
  await q.waitForTimeout(2600);
  await shot(q, "one");
  const row = await q.$(".cl-ideas");
  if (row) {
    await row.scrollIntoViewIfNeeded();
    await row.evaluate((e) => (e.scrollLeft = 300));
    await q.waitForTimeout(700);
    await shot(q, "ideas");
  }
  await b.close();
  console.log(execFileSync("python3", ["r7/grid.py", out, String(files.length), ...files]).toString().trim());
  console.log(bad.length ? bad.join("\n") : "no errors");
})();
