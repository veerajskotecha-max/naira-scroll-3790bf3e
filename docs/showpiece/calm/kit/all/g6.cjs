/* node g6.cjs <width> <height> : moving about: menu, kinds, filter, a piece, back to the same spot, choosing, quick add, the photographs */
const { chromium } = require("playwright"); const [w, h] = [+process.argv[2] || 390, +process.argv[3] || 780]; const AT = process.env.AT || 4820;
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }); const p = await c.newPage(); const out = [];
  const ok = (n, v, x = "") => out.push(`${v ? "ok " : "NOT"} ${n} ${x}`); p.on("pageerror", (e) => out.push("ERROR " + String(e).slice(0, 200)));
  const shot = (n) => p.screenshot({ path: `s/g/n${w}-${n}.png` }); const W = (t) => p.waitForTimeout(t); const hash = () => p.evaluate(() => location.hash);
  const y = () => p.evaluate(() => Math.round(scrollY)); const to = (v) => p.evaluate((v) => scrollTo(0, v), v);
  await p.goto(`http://127.0.0.1:${AT}/`); await W(900);
  await p.locator(".ca-head > button").first().tap(); await W(600); await shot("menu"); await p.locator(".ca-menu button", { hasText: /^Rings$/ }).tap(); await W(700);
  ok("menu leads to rings", (await hash()) === "#rings", await hash()); await shot("rings"); ok("rings only", await p.evaluate(() => /Rings/.test(document.querySelector(".ca-all .ca-h").textContent)));
  await p.locator(".ca-kinds button", { hasText: "Necklaces" }).tap(); await W(400); ok("kind changes", (await hash()) === "#necklaces");
  await p.goBack(); await W(400); ok("back goes to all, not kind by kind", ["", "#all"].includes(await hash()), await hash());
  await to(2400); await W(300); await to(2300); await W(400); await shot("up");
  const y0 = await y(); await p.locator(".ca-tile__open").nth(14).evaluate((e) => e.click()); await W(900); ok("a piece opens at its top", (await y()) === 0, await hash());
  await p.goBack(); await W(900); ok("back to the same spot", Math.abs((await y()) - y0) < 4, `${y0} ${await y()}`);
  // filter: red
  await p.locator(".ca-look > button").tap(); await W(500); await p.locator(".ca-sift__tones button", { hasText: /^Red$/ }).tap(); await W(200); const say = await p.locator(".ca-sift .ca-buy").textContent(); await p.locator(".ca-sift .ca-buy").tap(); await W(700); ok("filter", (await p.locator(".ca-tile").count()) > 0, `${say}, tiles ${await p.locator(".ca-tile").count()}`); await shot("red");
  await p.goto(`http://127.0.0.1:${AT}/#mesh-band-ring`); await p.reload(); await W(900);
  await p.locator(".ca-first .ca-buy").tap(); await W(500); ok("asks for a size", (await p.locator(".ca-sizes[data-missing]").count()) === 1);
  const free = p.locator(".ca-sizes button:not([disabled])"); ok("sizes to be had", (await free.count()) > 0, await free.count()); await free.first().tap(); await W(300); await shot("sized"); ok("button says add", /Add to bag/.test(await p.locator(".ca-first .ca-buy").textContent()));
  await p.locator(".ca-first .ca-buy").tap(); await W(900); await shot("ringbag"); ok("bag names the choice", /Silver|Gold/.test(await p.locator(".ca-bag__rows").innerText()), (await p.locator(".ca-bag__rows li").first().innerText()).replace(/\n/g, " / "));
  await p.keyboard.press("Escape"); await W(500);
  await p.locator(".ca-first .ca-marks button").first().tap(); await W(700); await shot("other"); ok("another one is not in the bag yet", /Add to bag|Choose|sold out/i.test(await p.locator(".ca-first .ca-buy").textContent()), await p.locator(".ca-first .ca-buy").textContent());
  await p.locator(".ca-slides button").first().tap(); await W(900); await shot("photos"); await p.keyboard.press("Escape"); await W(400);
  await p.goto(`http://127.0.0.1:${AT}/#rouge-riviere-bracelet`); await p.reload(); await W(900); await p.locator(".ca-first .ca-marks button").nth(2).tap(); await W(800); ok("family colour", (await hash()).includes("riviere"), await hash()); await shot("family");
  await p.locator(".ca-head__name").tap(); await W(700); ok("the name leads to the shop", (await hash()) === "#all", await hash());
  await p.goto(`http://127.0.0.1:${AT}/#aqua-heart-drops-silver`); await p.reload(); await W(800); await p.locator(".ca-first .ca-buy").tap(); await W(300); ok("pre-order says it is a trial", /trial/.test(await p.locator(".ca-first__foot").innerText()));
  console.log(out.join("\n")); await b.close();
})();
