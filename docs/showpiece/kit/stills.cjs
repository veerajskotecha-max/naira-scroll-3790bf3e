// Stills for the review page (read only; guarded by sp.cjs).
const { chromium } = require('playwright');
const path = require('path');
const { guard } = require('./sp.cjs');
const base = 'http://127.0.0.1:8098';
const OUT = path.join(__dirname, 'stills');
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const shoot = async (name, url, opts = {}) => {
    const errors = [];
    const ctx = await b.newContext({ viewport: { width: 390, height: opts.h || 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await guard(page, errors);
    await page.goto(base + url, { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(2200);
    if (opts.steps) await opts.steps(page);
    await page.screenshot({ path: path.join(OUT, name + '.png') });
    console.log(name, JSON.stringify(errors));
    await ctx.close();
  };
  await shoot('now-plp', '/jewellery?look=now');
  await shoot('c-plp', '/jewellery?look=c');
  await shoot('now-pdp', '/jewellery/baguette-eternity-band?look=now', { h: 1080 });
  await shoot('c-pdp', '/jewellery/baguette-eternity-band?look=c', { h: 1080 });
  const down = async (page) => { for (const y of [400, 800, 1200, 1500]) { await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y); await page.waitForTimeout(220); } for (const y of [1440, 1380, 1320]) { await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y); await page.waitForTimeout(220); } await page.waitForTimeout(800); };
  await shoot('now-row', '/jewellery?look=now', { steps: down });
  await shoot('c-row', '/jewellery?look=c', { steps: down });
  await shoot('c-menu', '/jewellery?look=c', { steps: async (page) => { await page.locator('button[aria-label*="menu" i]').first().tap(); await page.waitForTimeout(1300); } });
  await b.close();
})();
