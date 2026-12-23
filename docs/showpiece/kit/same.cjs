// Is today's shop still exactly today's shop? The same screens from two copies of the site,
// taken with the same guard, to be compared pixel by pixel. NEVER taps "Buy now" or "Checkout".
// Usage: node same.cjs <port> <outFolder> shop|pdp|bag
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const { guard } = require('./sp.cjs');
const [port, out, part] = [process.argv[2], process.argv[3], process.argv[4]];
const base = `http://127.0.0.1:${port}`;
const OUT = path.join(__dirname, out); fs.mkdirSync(OUT, { recursive: true });
const still = `*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}`;
(async () => {
  const b = await chromium.launch(); const errors = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const page = await ctx.newPage(); await guard(page, errors);
  const go = async (p) => { await page.goto(base + p, { waitUntil: 'networkidle', timeout: 60000 }); await page.addStyleTag({ content: still }); await page.waitForTimeout(900); };
  const shot = async (n) => { await page.evaluate(async () => { await Promise.all([...document.images].filter((i) => !i.complete && i.getBoundingClientRect().top < innerHeight * 1.5 && i.getBoundingClientRect().bottom > 0).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 4000); }))); }); await page.waitForTimeout(250); await page.screenshot({ path: path.join(OUT, n + '.png') }); };
  const at = async (y) => { await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(500); };
  if (part === 'shop') { await go('/jewellery?look=now'); await shot('shop-1'); await at(900); await shot('shop-2'); await at(2100); await shot('shop-3'); }
  if (part === 'pdp') for (const s of ['baguette-huggies', 'aquarelle-riviere-bracelet', 'mesh-band-ring']) { await go(`/jewellery/${s}?look=now`); await shot(`${s}-1`); await at(620); await shot(`${s}-2`); await at(1350); await shot(`${s}-3`); }
  if (part === 'bag') {
    let n = 0;
    for (const s of ['baguette-tennis-bracelet', 'prism-riviere-bracelet', 'woven-gold-hoops']) {
      await go(`/jewellery/${s}?look=now`);
      const add = page.locator('#product-actions button', { hasText: /Add to bag/i }).first();
      await add.scrollIntoViewIfNeeded(); await add.tap(); await page.waitForTimeout(2300);
      const foot = page.locator('[data-bag-foot]');
      if (!(await foot.count())) { await page.locator('nav button[aria-label*="bag" i], header button[aria-label*="bag" i], button[aria-label*="cart" i]').last().tap().catch(() => {}); await page.waitForTimeout(1300); }
      await shot(`bag-${++n}`);
      const c = page.locator('[data-bag-close]'); if (await c.count()) { await c.first().tap().catch(() => {}); await page.waitForTimeout(400); }
    }
  }
  console.log(port, part, 'errors', JSON.stringify(errors)); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
