/* The gesture in pictures: node touch.cjs <w>x<h> <out.jpg> */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
(async () => {
  const [size, out, x = 'navy-baguette-bracelet'] = process.argv.slice(2);
  const [w, h] = size.split('x').map(Number);
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await c.newPage(); const cdp = await c.newCDPSession(p);
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`);
  await p.waitForSelector('.ca-jewel[data-in]');
  fs.mkdirSync('t', { recursive: true }); const shots = [];
  const shot = async (n) => { const f = `t/${n}.png`; await p.screenshot({ path: f, clip: { x: 0, y: 0, width: w, height: h * .84 } }); shots.push(f); };
  const say = () => p.evaluate(() => ({ h1: document.querySelector('h1').textContent, imgs: document.querySelectorAll('.ca-jewel img:not([src*="shade"])').length, hash: location.hash, hint: document.querySelector('.ca-jewel__hint')?.dataset.gone ?? 'there', now: [...document.querySelectorAll('.ca-stones button')].findIndex((e) => e.dataset.now !== undefined) }));
  /* 1: the page shows by itself what a thumb can do */
  await p.waitForTimeout(1500); await shot('a1'); await p.waitForTimeout(420); await shot('a2'); console.log('shown', await say());
  await p.waitForTimeout(1800); console.log('after', await say());
  /* 2: a thumb drawn to the left, stone by stone */
  const T = (type, X, Y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: X, y: Y }] });
  const y = h * .36; let X = w * .78;
  await T('touchStart', X, y);
  for (let i = 0; i < 12; i++) { X -= w * .024; await T('touchMove', X, y); await p.waitForTimeout(28); }
  await p.waitForTimeout(140); await shot('b1'); console.log('drawn', await say());
  for (let i = 0; i < 10; i++) { X -= w * .024; await T('touchMove', X, y); await p.waitForTimeout(28); }
  await p.waitForTimeout(140); await shot('b2');
  await T('touchEnd', X, y); await p.waitForTimeout(70); await shot('b3'); await p.waitForTimeout(500); await shot('b4'); console.log('let go', await say());
  /* 3: drawn and drawn back: nothing changes */
  X = w * .3; await T('touchStart', X, y); for (let i = 0; i < 8; i++) { X += w * .03; await T('touchMove', X, y); await p.waitForTimeout(24); } for (let i = 0; i < 8; i++) { X -= w * .03; await T('touchMove', X, y); await p.waitForTimeout(24); } await p.waitForTimeout(80); await T('touchEnd', X, y); await p.waitForTimeout(500); console.log('back', await say());
  /* 4: a tap on a colour */
  await p.locator('.ca-stones button').nth(5).tap(); await p.waitForTimeout(90); await shot('c1'); await p.waitForTimeout(500); await shot('c2'); console.log('tapped', await say());
  /* 5: up and down still scrolls */
  X = w * .5; let Y = h * .4; await T('touchStart', X, Y); for (let i = 0; i < 8; i++) { Y -= 26; await T('touchMove', X + i, Y); await p.waitForTimeout(16); } await T('touchEnd', X, Y); await p.waitForTimeout(300); console.log('scrolled', await p.evaluate(() => scrollY), await say());
  await b.close();
  console.log(execFileSync('python3', ['sheet.py', out, String(shots.length), '300', ...shots]).toString());
})();
