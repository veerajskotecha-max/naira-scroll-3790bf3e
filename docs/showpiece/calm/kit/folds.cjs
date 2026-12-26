/* The folds opened, and the pincode with a Mumbai, a far, a blocked and a wrong number: node folds.cjs <w>x<h> <out folder> <handles…> */
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [size, out, ...xs] = process.argv.slice(2);
  const [w, h] = size.split('x').map(Number);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await Promise.all(xs.map(async (x, i) => {
    const p = await c.newPage();
    p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`);
    await p.waitForSelector('.ca-jewel[data-in]');
    for (const f of await p.$$('.ca-fold h3 button')) await f.evaluate((e) => e.getAttribute('aria-expanded') !== 'true' && e.click());
    await p.waitForTimeout(700);
    if (i === 0) {
      for (const n of ['400001', '781001', '194101', '12']) {
        const box = p.locator('.ca-fold input').first();
        await box.fill('');
        await box.pressSequentially(n);
        await box.press('Enter').catch(() => {});
        await p.waitForTimeout(400);
        console.log(n, '|', (await p.locator('.ca-fold:has(input)').innerText()).replace(/\s+/g, ' ').slice(0, 420));
      }
      await p.locator('.ca-fold input').first().fill('400001').catch(() => {});
      await p.waitForTimeout(300);
    }
    const el = await p.locator('.ca-fold').first().evaluateHandle((e) => e.parentElement);
    await el.asElement().screenshot({ path: `${out}/${x}.png` });
  }));
  await b.close();
})();
