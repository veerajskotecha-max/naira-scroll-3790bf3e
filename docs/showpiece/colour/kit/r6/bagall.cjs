/* node r6/bagall.cjs <out.jpg> <w>x<h> <handle,…|all> [port] [columns] : from every page: pick two, add all three, and the bag as it then stands. Does she stand beside them, does every row fit, does the sum add up? */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const [out, size, handles, port = "4813", columns = "10"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const all = require("../app2/src/colour.json").filter((p) => p.jewel).map((p) => p.handle);
const jobs = (handles === "all" ? all : handles.split(",")).map((n, i) => [n, i]);
const bad = [];
const dir = out + "-d";
fs.mkdirSync(dir, { recursive: true });
const figure = (t) => Number(t.replace(/[^\d]/g, ""));
const one = async (b, n, i) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  p.on("pageerror", (e) => bad.push(n + ": " + e.message));
  await p.goto(`http://127.0.0.1:${port}/#${n}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(600);
  await p.evaluate(() => scrollTo({ top: 1.66 * innerHeight, behavior: "instant" }));
  await p.waitForTimeout(1100);
  const tapOn = async (el) => {
    const r = await el.boundingBox();
    await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  };
  for (let k = 0; k < 2; k++) {
    const el = (await p.$$(".cl-slide[data-now]:not([data-on]) .cl-take"))[0];
    if (!el) break;
    await tapOn(el);
    await p.waitForTimeout(900);
  }
  await p.waitForSelector(".cl-worn[data-still]", { timeout: 9000 }).catch(() => bad.push(n + ": stays in strips"));
  await p.waitForTimeout(300);
  await tapOn(await p.$(".cl-dock .cl-buy"));
  await p.waitForSelector(".cl-bag");
  await p.waitForTimeout(2000);
  const seen = await p.evaluate(() => {
    const rows = [...document.querySelectorAll(".cl-block")].map((b) => {
      const box = b.getBoundingClientRect();
      const say = b.querySelector(".cl-block__say");
      const top = say.querySelector("b").getBoundingClientRect().top;
      const foot = say.querySelector("button").getBoundingClientRect().bottom;
      return { fits: top >= box.top + 2 && foot <= box.bottom - 2, now: b.querySelector(".cl-roll .cl-sr").textContent };
    });
    const her = document.querySelector(".cl-portrait");
    return { rows, her: !!her && her.querySelectorAll("img").length === 3, total: document.querySelector(".cl-sum .cl-roll .cl-sr").textContent, moving: document.querySelector(".cl-bag").hasAttribute("data-moving"), wide: document.documentElement.scrollWidth > innerWidth };
  });
  if (!seen.her) bad.push(n + ": she is not in the bag");
  if (seen.rows.some((r) => !r.fits)) bad.push(n + ": a row is too low");
  const sum = seen.rows.reduce((t, r) => t + figure(r.now), 0);
  if (sum !== figure(seen.total)) bad.push(`${n}: ${sum} is not ${seen.total}`);
  if (seen.moving || seen.wide) bad.push(n + ": " + JSON.stringify(seen));
  await p.screenshot({ path: `${dir}/${String(i).padStart(2, "0")}-${n}.png` });
  await c.close();
};
const worker = async (b) => {
  while (jobs.length) {
    const [n, i] = jobs.shift();
    await one(b, n, i).catch((e) => bad.push(n + " stopped: " + e.message.split("\n")[0]));
  }
};
const main = async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  await Promise.all([worker(b), worker(b), worker(b)]);
  await b.close();
  execFileSync("python3", ["grid20.py", dir, columns, w > 380 ? "0.42" : "0.5", out]);
  console.log(bad.length ? "BAD\n" + bad.join("\n") : "no errors");
};
main();
