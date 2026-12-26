/* every tab of the shop, whole, in both views: node tabs.cjs <out> <kinds,..> */
const { chromium } = require("playwright");
(async () => { const [o, ks] = process.argv.slice(2); const b = await chromium.launch();
  await Promise.all(ks.split(",").map(async (k) => { for (const on of [0, 1]) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, reducedMotion: "reduce" }); const p = await c.newPage();
    await p.goto("http://127.0.0.1:4820/" + (k === "all" ? "" : "#" + k)); await p.waitForSelector(".ca-tile"); 
    if (on) { const t = p.locator(".ca-look button", { hasText: "On her" }); if (await t.count()) await t.first().click(); else console.log(k, "no switch", await p.locator(".ca-look").innerText()); }
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); }); await p.waitForTimeout(500);
    await p.addStyleTag({ content: ".ca-look,header{position:static!important}" }); await p.screenshot({ path: `s/g/${o}-${k}-${on}.png`, fullPage: true }); console.log(k, on, await p.locator(".ca-tile").count(), await p.evaluate(() => document.body.scrollHeight)); await c.close(); } }));
  await b.close(); })();
