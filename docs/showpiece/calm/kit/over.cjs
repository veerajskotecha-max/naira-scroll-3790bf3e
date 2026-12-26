/* Bag, wrist check, photographs, menu, foot bar: node over.cjs <w>x<h> <out.jpg> */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
(async () => {
  const [size, out, x = 'navy-baguette-bracelet'] = process.argv.slice(2);
  const [w, h] = size.split('x').map(Number);
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await c.newPage(); p.setDefaultTimeout(5000);
  p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('ERR', m.text()));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`);
  await p.waitForSelector('.ca-jewel[data-in]');
  const dir = 'o' + size; fs.mkdirSync(dir, { recursive: true }); const shots = [];
  const shot = async (n) => { const f = `${dir}/${n}.png`; await p.screenshot({ path: f }); shots.push(f); };
  const wait = (t) => p.waitForTimeout(t);
  const close = async () => { await p.locator('.ca-over .ca-x, .ca-view > .ca-x').last().tap(); await wait(420); };
  try {
    await p.locator('.ca-head button').last().tap(); await wait(620); await shot('1bag-empty'); await close();
    await p.locator('.ca-first .ca-buy').tap(); await wait(700); await shot('2bag-one');
    await p.locator('.ca-next li button').first().tap(); await wait(600); await shot('3bag-two');
    await p.locator('.ca-next li button').nth(1).tap(); await wait(600); await shot('4bag-three');
    await p.locator('.ca-next li button').nth(2).tap(); await wait(600); await shot('5bag-four');
    await p.locator('.ca-bag footer .ca-buy').tap(); await wait(300); await shot('6bag-checkout'); await close();
    if (await p.locator('.ca-first .ca-link').count()) { await p.locator('.ca-first .ca-link').tap(); await wait(600); await shot('7fit'); await p.locator('.ca-fit li button').nth(2).tap(); await wait(500); await shot('8fit-apart'); await close(); }
    await p.locator('.ca-jewel > button:not(.ca-jewel__real)').tap(); await wait(600); await shot('9photo-close'); await p.keyboard.press('ArrowRight'); await wait(700); await shot('9photo-whole'); await p.keyboard.press('ArrowLeft'); await wait(500); await p.keyboard.press('ArrowLeft'); await wait(700); await shot('9photo-worn'); await p.touchscreen.tap(w / 2, h / 2); await wait(600); await shot('9photo-near'); await close();
    await p.locator('.ca-head button').first().tap(); await wait(700); await shot('A menu'); await close();
    await p.evaluate(() => scrollTo(0, 1500)); await wait(500); await shot('B dock');
    await p.evaluate(() => document.querySelector('.ca-wear').scrollIntoView()); await wait(900); await shot('C wear-with-bag');
  } catch (e) { console.log('STOP', e.message.split('\n')[0]); await shot('Z'); }
  await b.close();
  console.log(execFileSync('python3', ['sheet.py', out, '8', '320', ...shots]).toString());
})();
