/* First screens of pages: node first.cjs <w>x<h> <out folder> [handles…] */
const { chromium } = require('playwright');
const fs = require('fs');
const [size, out, ...only] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const all = JSON.parse(fs.readFileSync(__dirname + '/../app3/src/calm.json')).filter((p) => p.jewel).map((p) => p.handle);
const list = only.length ? only : all;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 700, hasTouch: w < 700 });
  const queue = [...list];
  const errors = [];
  await Promise.all([0, 1, 2].map(async () => {
    const p = await c.newPage();
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    while (queue.length) {
      const x = queue.shift();
      await p.goto('about:blank');
      await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`);
      await p.waitForSelector('.ca-jewel[data-in]', { timeout: 8000 });
      await p.waitForTimeout(Number(process.env.WAIT || 650));
      await p.screenshot({ path: `${out}/${x}.png` });
    }
  }));
  await b.close();
  console.log(list.length, 'pages', errors.length ? [...new Set(errors)] : 'no errors');
})();
