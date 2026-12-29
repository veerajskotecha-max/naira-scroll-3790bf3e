/* The sheet that asks for a ring's size over the list, closed and with its size guide, and the bag with that ring. AT=4849 DPR=2 node quickpics.cjs <w>x<h> <out> */
const { start } = require("./lib.cjs"); const fs = require("fs");
(async () => {
  const [size, out] = process.argv.slice(2); const [w, h] = size.split("x").map(Number); fs.mkdirSync(out, { recursive: true });
  const { page, errors, go, close } = await start(w, h, {});
  await go("/jewellery/collections/rings"); await page.waitForTimeout(1200);
  const put = page.locator('.ca-put', { hasText: /^Choose size/ }).first(); await put.scrollIntoViewIfNeeded(); await page.waitForTimeout(700); await put.click(); await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/sheet1.png` });
  await page.locator('.ca-quick .ca-link').click(); await page.waitForTimeout(700); await page.screenshot({ path: `${out}/sheet2.png` });
  const words = await page.locator('.ca-quick').innerText(); console.log(JSON.stringify(words));
  await page.locator('.ca-quick .ca-sizes button:not([disabled])').first().click(); await page.waitForTimeout(300);
  await page.locator('.ca-quick > .ca-buy').click(); await page.waitForTimeout(2600);
  await page.screenshot({ path: `${out}/sheet3.png` });
  if (!(await page.locator('.ca-bag:visible').count())) { await page.locator('.ca-head__bag:visible, .ca-head button[aria-label*="bag" i]:visible').first().click(); await page.waitForTimeout(1200); }
  await page.screenshot({ path: `${out}/bag.png` });
  console.log(JSON.stringify(await page.locator('.ca-bag').innerText()).slice(0, 500));
  console.log(errors.length ? errors.slice(0, 5) : "no errors"); await close();
})().catch((e) => { console.log("BROKE", e.message.slice(0, 400)); process.exit(1); });
