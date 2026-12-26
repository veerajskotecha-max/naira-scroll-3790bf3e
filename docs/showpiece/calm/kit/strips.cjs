/* Whole pages of many pieces: node strips.cjs <w>x<h> <out folder> <scale> [handles…] */
const { chromium } = require('playwright');
const fs = require('fs');
const [size, out, k, ...only] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const all = JSON.parse(fs.readFileSync(__dirname + '/../app3/src/calm.json')).filter((p) => p.jewel && (!p.family || p.key === 'navy')).map((p) => p.handle);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +k, isMobile: w < 700, hasTouch: w < 700 });
  const queue = only.length ? [...only] : [...all]; const said = [];
  await Promise.all([0, 1, 2].map(async () => {
    const p = await c.newPage(); let x;
    p.on('pageerror', (e) => said.push(x + ' ERR ' + e.message)); p.on('console', (m) => m.type() === 'error' && said.push(x + ' ERR ' + m.text()));
    while ((x = queue.shift())) {
      await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`);
      await p.waitForSelector('.ca-jewel[data-in]');
      const H = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += h * .8) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(90); }
      await p.waitForTimeout(450); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(320);
      await p.screenshot({ path: `${out}/${x}.png`, fullPage: true });
      said.push(`${x} ${H} (${(H / h).toFixed(1)}) wide ${await p.evaluate(() => document.documentElement.scrollWidth)}`);
    }
  }));
  await b.close(); console.log(said.join('\n'));
})();
