/* node r7/posters.cjs <out.jpg> <w>x<h> <handles, or all> [port] [scale] [columns]   the poster as it stands, one picture for each page, with the first pieces offered; three pages at a time */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const [out, size, want, port = "4813", scale = "1", columns = "7"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
const ALL = JSON.parse(fs.readFileSync("app2/src/colour.json", "utf8")).filter((p) => p.jewel).map((p) => p.handle);
const list = want === "all" ? ALL : want.split(",");
const OPEN = ".cl-slot:not([data-own]) .cl-slide[data-now]:not([data-on]) .cl-take";

const one = async (b, handle, bad) => {
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +scale, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  p.on("pageerror", (e) => bad.push(`${handle}: ${e}`));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
  await p.waitForTimeout(2200);
  await p.evaluate(() => window.scrollTo({ top: innerHeight * 1.66, behavior: "instant" }));
  await p.waitForTimeout(1800);
  await (await p.$$(OPEN))[0].tap({ force: true });
  await p.waitForTimeout(1500);
  await (await p.$$(OPEN))[0].tap({ force: true });
  await p.waitForSelector(".cl[data-poster=stands]", { timeout: 6000 }).catch(() => bad.push(`${handle}: no poster`));
  /* Every run is taken to where it stands. */
  await p.waitForTimeout(500);
  await p.evaluate(() => document.getAnimations().forEach((a) => {
    const t = a.effect?.getComputedTiming();
    if (t && t.duration > 3000) a.pause();
  }));
  await p.waitForTimeout(2600);
  const f = `${out}.${handle}.png`;
  await p.screenshot({ path: f });
  await c.close();
  return f;
};
const main = async () => {
  const b = await chromium.launch();
  const bad = [];
  const files = [];
  const todo = list.map((h, i) => [h, i]);
  await Promise.all([0, 1, 2].map(async () => {
    for (let next = todo.shift(); next; next = todo.shift()) files[next[1]] = await one(b, next[0], bad).catch((e) => void bad.push(`${next[0]}: ${String(e).slice(0, 90)}`));
  }));
  await b.close();
  execFileSync("python3", ["r7/grid.py", out, columns, ...files.filter(Boolean)], { stdio: "inherit" });
  console.log(bad.length ? bad : "no errors");
};
main();
