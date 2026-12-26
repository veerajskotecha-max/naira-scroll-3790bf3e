/* What is new on the page: her photograph, the ruler with its labels, whether it stays gold.  node r9/lower.cjs <w>x<h> <out> [handles] */
const { chromium } = require('playwright');
const fs = require('fs');
const [size, out, ...only] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const all = JSON.parse(fs.readFileSync(__dirname + '/../app3/src/calm.json')).filter((p) => p.jewel && (!p.family || ['navy', 'silver'].includes(p.key))).map((p) => p.handle);
const queue = [...(only.length ? only : all)];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await Promise.all([0, 1, 2].map(async () => {
    const p = await c.newPage();
    p.on('pageerror', (e) => console.log('ERR', e.message));
    while (queue.length) {
      const x = queue.shift();
      await p.goto('about:blank');
      await p.goto(`http://127.0.0.1:${process.env.PORT || 4816}/#${x}`);
      await p.waitForSelector('.ca-jewel[data-in]');
      await p.addStyleTag({ content: '.ca-head,.ca-dock{display:none!important}' });
      for (const s of (process.env.ONLY || 'her,real,stays').split(',')) {
        const el = await p.$('.ca-' + s);
        await el.scrollIntoViewIfNeeded();
        await p.evaluate(async (el) => { for (const i of el.querySelectorAll('img')) { i.loading = 'eager'; await i.decode().catch(() => {}); } }, el);
        await p.waitForTimeout(420);
        await el.screenshot({ path: `${out}/${x}-${s}.png` });
      }
    }
  }));
  await b.close();
})();
