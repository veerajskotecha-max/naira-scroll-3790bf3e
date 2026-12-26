/* On a computer: node wide.cjs <out.jpg> */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); fs.mkdirSync('wide', { recursive: true }); const shots = []; const shot = async (n) => { const f = `wide/${n}.png`; await p.screenshot({ path: f }); shots.push(f); };
  await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#navy-baguette-bracelet`); await p.waitForSelector('.ca-jewel[data-in]'); await p.waitForTimeout(3600); await shot(1);
  await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#bold-dome-huggies`); await p.waitForSelector('.ca-jewel[data-in]'); await p.waitForTimeout(700); await shot(2);
  await p.locator('.ca-slides__at button').nth(1).click(); await p.waitForTimeout(900); await shot(3);
  await p.locator('.ca-first .ca-buy').click(); await p.waitForTimeout(800); await shot(4);
  await p.locator('.ca-bag .ca-x').click(); await p.waitForTimeout(500); await p.locator('.ca-three').scrollIntoViewIfNeeded(); await p.waitForTimeout(800); await shot(5);
  await p.locator('.ca-head button').first().click({ force: true }).catch(() => {}); await p.waitForTimeout(800); await shot(6);
  await b.close(); console.log(execFileSync('python3', ['sheet.py', process.argv[2], '3', '840', ...shots]).toString());
})();
