// Count how the live catalogue files under colours (read only: one catalogue query, guarded).
const { chromium } = require('playwright');
const { guard } = require('./sp.cjs');
(async () => {
  const b = await chromium.launch();
  const errors = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await guard(page, errors);
  await page.goto('http://127.0.0.1:8098/jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(1500);
  const out = await page.evaluate(async () => {
    const tone = await import('/src/lib/tone.ts');
    const live = await import('/src/hooks/useLiveJewellery.ts');
    const shop = await import('/src/lib/shopify.ts');
    const nodes = await shop.fetchShopifyProducts();
    const pieces = live.liveCatalogue(nodes);
    const none = pieces.filter((p) => tone.toneKeys(p).length === 0);
    const noMain = pieces.filter((p) => tone.toneKeyOf(p) === null);
    const counts = tone.toneCounts(pieces).map((c) => c.tone.label + ' ' + c.count);
    const multi = pieces.filter((p) => tone.toneKeys(p).length > 1).length;
    return { pieces: pieces.length, counts, noColourAtAll: none.length, noColourNames: none.map((p) => p.name).slice(0, 20), noMainTone: noMain.length, filedUnderMoreThanOne: multi };
  });
  console.log(JSON.stringify(out, null, 1));
  console.log('errors', JSON.stringify(errors));
  await b.close();
})();
