// everything that opens, on a wide page: AT=4823 node r24/open.cjs <w> <h> <out>
const { chromium } = require("playwright");
const [w, h, out] = process.argv.slice(2); const U = `http://127.0.0.1:${process.env.AT || 4823}/`;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +w, height: +h } }); const p = await c.newPage(); const W = (n) => p.waitForTimeout(n);
  const bad = []; p.on("pageerror", (e) => bad.push(e.message)); let n = 0;
  const go = async (a = "") => { await p.goto("about:blank"); await p.goto(U + (a ? "#" + a : "")); await W(1200); };
  const shot = async (s) => { await W(500); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o) bad.push(s + " over " + o); await p.screenshot({ path: `${out}/${String(++n).padStart(2, "0")}-${s}-${w}.png` }); };
  const [part, of] = (process.env.PART || "0/1").split("/"); let k = 0; const step = async (s, f) => { if (k++ % +of !== +part) return; n = k - 1; p.setDefaultTimeout(6000); try { await f(); await shot(s); } catch (e) { bad.push(s + ": " + e.message.split("\n")[0]); } };
  const put = (s) => p.locator(".ca-all .ca-tile", { hasText: s }).first().locator(".ca-put");
  await step("bag-empty", async () => { await go(); await p.locator(".ca-head button", { hasText: "Bag" }).last().click(); });
  await step("bag-one", async () => { await go(); await put("Woven Gold Hoops").click(); await W(500); if (!(await p.locator(".ca-bag").count())) await p.locator(".ca-head button", { hasText: "Bag" }).last().click(); });
  await step("bag-three", async () => { await go(); for (const s of ["Woven Gold Hoops", "Cushion Halo Ring", "Bold Nocturne Chain"]) { await put(s).click(); await W(500); if (await p.locator(".ca-bag").count()) { await p.keyboard.press("Escape"); await W(400); } } await p.locator(".ca-head button", { hasText: "Bag" }).last().click(); });
  await step("search", async () => { await go(); await p.locator(".ca-head button", { hasText: "Search" }).click(); await W(400); await p.keyboard.type("pearl"); });
  await step("filter", async () => { await go(); await p.locator(".ca-look > button", { hasText: "Filter" }).click(); });
  await step("size-asked", async () => { await go("rings"); await put("Baguette Eternity Band").click(); });
  await step("on-her", async () => { await go(); await p.locator(".ca-look button", { hasText: "On her" }).click(); });
  await step("lower", async () => { await go(); await p.evaluate(() => scrollTo(0, 2600)); await W(600); });
  await step("viewer", async () => { await go("asscher-solitaire-ring"); await p.locator(".ca-shots button").nth(1).click(); });
  await step("dock", async () => { await go("tubogas-dome-ring"); await p.evaluate(() => scrollTo(0, 2300)); await W(700); });
  await step("wrist", async () => { await go("navy-baguette-bracelet"); await p.locator(".ca-buying__side button", { hasText: "See which one fits" }).first().click(); });
  await step("reviews", async () => { await go("asscher-solitaire-ring"); const q = p.locator("button", { hasText: "Read more reviews" }); await q.scrollIntoViewIfNeeded(); await q.click(); });
  await step("reel", async () => { await go("asscher-solitaire-ring"); const q = p.locator(".ca-reel__film > button").first(); await q.scrollIntoViewIfNeeded(); await W(500); await q.click(); await W(900); });
  await step("ring-help", async () => { await go("baguette-eternity-band"); await p.locator(".ca-buying__side button", { hasText: "Find your size" }).first().click(); });
  console.log("errors", bad.length, bad); await b.close();
})();
