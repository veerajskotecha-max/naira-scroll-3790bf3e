/* The line under the button, the shop's rating and the foot of the bag at four widths: node more.cjs */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  await Promise.all([320, 360, 375, 390].map(async (w) => {
    const c = await b.newContext({ viewport: { width: w, height: 640 }, isMobile: true, hasTouch: true }); const p = await c.newPage(); const h = 'navy-baguette-bracelet';
    await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/?${h}#${h}`); await p.waitForSelector('.ca-jewel[data-in]'); await p.evaluate(() => document.fonts.ready);
    const lines = (s) => p.evaluate((s) => [...document.querySelectorAll(s)].map((el) => { const r = document.createRange(); r.selectNodeContents(el); const q = [...r.getClientRects()].filter((x) => x.width > 1); const tops = [...new Set(q.map((x) => Math.round(x.top)))]; return `${el.innerText.replace(/\s+/g, ' ').slice(0, 70)} [${tops.length} line${tops.length > 1 ? 's' : ''}, ${Math.round(Math.max(...q.map((x) => x.right)) - Math.min(...q.map((x) => x.left)))}]`; }), s);
    const out = [...await lines('.ca-first__more'), ...await lines('.ca-said > .ca-small > span')];
    await p.click('.ca-first .ca-buy'); await p.waitForSelector('.ca-bag'); await p.waitForTimeout(400); out.push(...await lines('.ca-trust > span'), ...await lines('.ca-sum > p > span:first-child'));
    console.log(w + '\n   ' + out.join('\n   '));
  }));
  await b.close();
})();
