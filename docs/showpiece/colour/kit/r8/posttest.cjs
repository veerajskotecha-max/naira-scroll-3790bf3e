/* node r8/posttest.cjs <out.jpg> <w>x<h> <handle> [port]   the posters in use: a pincode typed, each poster tapped (does its own photograph open?), the row of photographs, the details unfolded */
const { chromium } = require("playwright"); const { execFileSync } = require("child_process"); const fs = require("fs");
const [out, size, handle, port = "4813"] = process.argv.slice(2); const [w, h] = size.split("x").map(Number);
const piece = JSON.parse(fs.readFileSync("app2/src/colour.json", "utf8")).find((p) => p.handle === handle);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true }); const p = await c.newPage(); const bad = []; p.on("pageerror", (e) => bad.push(e.message));
  const files = []; const shot = async () => { const f = `${out}.${String(files.length).padStart(2, "0")}.png`; await p.screenshot({ path: f }); files.push(f); };
  const to = (q, a = 0.16) => p.evaluate(([q, a]) => scrollTo({ top: scrollY + document.querySelector(q).getBoundingClientRect().top - innerHeight * a, behavior: "instant" }), [q, a]);
  await p.goto(`http://127.0.0.1:${port}/#${handle}`); await p.waitForSelector(".cl-stage[data-awake]"); await p.waitForTimeout(500);
  await to(".cl-post"); await p.waitForTimeout(1200);
  const input = p.locator(".cl-post .cl-pin input"); await input.fill("400001"); await p.waitForTimeout(900); await shot();
  console.log("day:", await p.locator(".cl-post .cl-big").innerText(), "|", (await p.locator(".cl-post .cl-pin > p").innerText()).trim());
  await input.fill("000000"); await p.waitForTimeout(500); console.log("wrong:", (await p.locator(".cl-post .cl-pin > p").innerText()).trim()); await input.fill("781001"); await p.waitForTimeout(700); console.log("far:", await p.locator(".cl-post .cl-big").innerText(), "|", (await p.locator(".cl-post .cl-pin > p").innerText()).trim());
  await p.evaluate(() => document.activeElement.blur());
  const view = async (name) => { await p.waitForSelector(".cl-view", { timeout: 4000 }); await p.waitForTimeout(900); await shot(); const at = await p.evaluate(() => { const u = document.querySelector(".cl-view ul"); const i = Math.round(u.scrollLeft / u.clientWidth); return u.children[i].querySelector("img")?.getAttribute("src"); }); console.log(name, "opens", at); await p.keyboard.press("Escape"); await p.waitForTimeout(700); console.log("  closed:", (await p.locator(".cl-view").count()) === 0 || !(await p.locator(".cl-view").isVisible())); };
  await to(".cl-post"); await p.waitForTimeout(500); await p.locator(".cl-post__set > button").tap({ position: { x: w / 2, y: 150 } }); await view("the first poster");
  await to(".cl-said"); await p.waitForTimeout(500); await p.locator(".cl-said__her").tap({ position: { x: w / 2, y: 120 } }); await view("her photo");
  await to(".cl-keep"); await p.waitForTimeout(500); await p.locator(".cl-keep__set > button").tap({ position: { x: w / 2, y: 170 } }); await view("the second poster");
  await to(".cl-know", 0.3); await p.waitForTimeout(500); await p.locator(".cl-know__row").first().tap(); await view("the row");
  await p.locator(".cl-know .cl-fold button").first().tap(); await p.waitForTimeout(600); await to(".cl-know", 0.1); await p.waitForTimeout(500); await shot();
  console.log("her pictures:", piece.photos.map((x) => x.src).join(" "));
  await b.close(); execFileSync("python3", ["r7/grid.py", out, String(files.length), ...files], { stdio: "inherit" }); console.log(bad.length ? bad : "no errors");
})();
