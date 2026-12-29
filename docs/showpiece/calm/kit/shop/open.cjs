// node ship/open.cjs <w>x<h> <out>   pictures: menu, search, filter, bag with none, one, three; foot of a list
const { start } = require('./lib.cjs');
(async () => {
  const [size, out] = process.argv.slice(2);
  const [w, h] = size.split('x').map(Number);
  const phone = w < 900;
  const { page, errors, go, close } = await start(w, h, { calm: true });
  const shot = async (n) => { await page.waitForTimeout(500); await page.screenshot({ path: `${out}-${n}.png` }); };
  await go('/jewellery');
  if (phone) { await page.getByRole('button', { name: 'Menu', exact: true }).click(); await shot('menu'); await page.goBack(); await page.waitForTimeout(300); }
  await page.getByRole('button', { name: /search/i }).first().click(); await page.waitForTimeout(300); await page.keyboard.type('pearl'); await shot('search'); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  if (await page.locator('.ca-menu[data-open], .ca-over[data-open]').count()) { await page.goBack(); await page.waitForTimeout(400); }
  await page.getByRole('button', { name: /^Filter & sort/ }).click(); await shot('sift'); await page.goBack(); await page.waitForTimeout(400);
  await page.getByRole('button', { name: /bag/i }).filter({ visible: true }).first().click(); await shot('bag0'); await page.goBack(); await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelectorAll('.ca-read').forEach((d, i) => i < 3 && (d.open = true)));
  await page.evaluate(() => document.querySelector('.ca-reads').scrollIntoView()); await page.evaluate(() => window.scrollBy(0, -260)); await shot('reads');
  const add = page.locator('.ca-put:visible', { hasText: 'Add to bag' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await add.nth(0).click(); await page.waitForTimeout(900); await shot('added');
  await page.getByRole('button', { name: /bag/i }).filter({ visible: true }).first().click(); await shot('bag1');
  await page.goBack(); await page.waitForTimeout(500);
  await add.nth(0).click(); await page.waitForTimeout(800); await add.nth(1).click(); await page.waitForTimeout(800); await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(500);
  await page.getByRole('button', { name: /bag/i }).filter({ visible: true }).first().click(); await shot('bag3');
  await page.evaluate(() => { const s = document.querySelector('.ca-bag__scroll'); if (s) s.scrollTop = 9999; }); await shot('bag3foot');
  console.log(size, errors.length ? errors : 'no errors', page.url());
  await close();
})().catch((e) => { console.log('STOPPED', String(e).slice(0, 400)); process.exit(1); });
