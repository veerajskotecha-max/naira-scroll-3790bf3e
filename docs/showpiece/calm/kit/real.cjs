/* The second photograph of a one-colour piece, in its real size: half in, and standing.  node real.cjs <w>x<h> <out folder> [handles…] */
const { chromium } = require('playwright');
const fs = require('fs');
const [size, out, ...only] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const all = JSON.parse(fs.readFileSync(__dirname + '/../app3/src/calm.json')).filter((p) => p.jewel && !p.family).map((p) => p.handle);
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
      await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`);
      await p.waitForSelector('.ca-jewel[data-in]');
      await p.waitForTimeout(700);
      await p.evaluate(() => { const r = document.querySelector('.ca-slides'); r.style.scrollSnapType = 'none'; r.scrollLeft = r.clientWidth * 0.5; });
      await p.waitForTimeout(200);
      await p.screenshot({ path: `${out}/${x}-half.png` });
      await p.evaluate(() => { const r = document.querySelector('.ca-slides'); r.scrollLeft = r.clientWidth; r.style.scrollSnapType = ''; });
      await p.waitForTimeout(500);
      await p.screenshot({ path: `${out}/${x}.png` });
    }
  }));
  await b.close();
})();
