/* list.cjs <out> <w> <h> [port]: the trial's list of pieces, and what a tap on one does. */
const { chromium } = require("playwright");
const fs = require("fs");
const [out, w, h, port = "4811"] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  p.on("pageerror", (e) => console.log("ERR", e.message.slice(0, 300)));
  await p.goto(`http://127.0.0.1:${port}/`, { waitUntil: "load" });
  await p.waitForTimeout(2600);
  await p.locator(".cl-head__btn").first().tap();
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${out}/1-list.png` });
  console.log("rows", await p.locator(".trial-list li").count(), "scroll", await p.evaluate(() => { const e = document.querySelector(".trial-list"); return `${e.scrollHeight}/${e.clientHeight} wide ${e.scrollWidth}/${e.clientWidth}`; }));
  await p.locator(".trial-list li button", { hasText: "Pearl Legacy" }).tap();
  await p.waitForTimeout(2600);
  await p.screenshot({ path: `${out}/2-pearl.png` });
  console.log("hash", await p.evaluate(() => location.hash), "list open", await p.locator(".trial-list").count(), "y", await p.evaluate(() => scrollY));
  await p.goBack();
  await p.waitForTimeout(1800);
  await p.screenshot({ path: `${out}/3-back.png` });
  console.log("back to", await p.evaluate(() => location.hash || "(first)"), "word", (await p.locator(".cl-word").first().innerText().catch(() => "?")).replace(/\s+/g, " "));
  await b.close();
})();
