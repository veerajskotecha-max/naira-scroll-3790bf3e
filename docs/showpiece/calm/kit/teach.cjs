/* What the page shows by itself, once, before anybody has touched it, every 210 ms: node teach.cjs <w>x<h> <out.jpg> */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
(async () => {
  const [size, out, x = 'navy-baguette-bracelet'] = process.argv.slice(2);
  const [w, h] = size.split('x').map(Number);
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await c.newPage(); const cdp = await c.newCDPSession(p);
  p.on('pageerror', (e) => console.log('ERR', e.message));
  /* its own clock, so that a slow computer does not skip anything */
  await p.clock.install(); await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`);
  for (let i = 0; i < 40 && !(await p.$('.ca-jewel[data-in]')); i++) { await p.clock.runFor(50); await p.waitForTimeout(30); }
  fs.mkdirSync('t', { recursive: true }); const shots = []; const at = [];
  for (let i = 0; i < 18; i++) {
    await p.clock.runFor(210); await p.waitForTimeout(40);
    const n = await p.locator('.ca-jewel img').count(); at.push(n);
    if (n > 1 || shots.length === 0 || at[i - 1] > 1) { const f = `t/teach${i}.png`; await p.screenshot({ path: f, clip: { x: 0, y: 60, width: w, height: h * .56 } }); shots.push(f); }
  }
  console.log('photographs at a time', at.join(' '));
  await b.close();
  console.log(execFileSync('python3', ['sheet.py', out, '7', '300', ...shots]).toString());
})();
