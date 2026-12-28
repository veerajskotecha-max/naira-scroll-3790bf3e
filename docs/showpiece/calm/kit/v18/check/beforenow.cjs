/* AT=4826 node q/beforenow.cjs <out folder> <handle> : the page after "Try it on": the bracelet, the whole look, and its size, as on the owner's phone (393×746 at 3) */
const { chromium } = require('playwright'); const fs = require('fs'); const at = process.env.AT || 4826; const [out, h] = process.argv.slice(2);
(async () => { fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 393, height: 746 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }); const p = await c.newPage(); p.setDefaultTimeout(8000);
  await p.goto(`http://127.0.0.1:${at}/#${h}`); await p.waitForTimeout(1800); await p.screenshot({ path: `${out}/${h}-0.png` });
  await p.locator('.ca-parts button', { hasText: 'Try it on' }).first().tap(); await p.waitForTimeout(3600); await p.screenshot({ path: `${out}/${h}-1.png` });
  await p.locator('.ca-three button', { hasText: 'See the whole look' }).first().tap().catch(async () => { await p.getByText('See the whole look').first().tap(); }); await p.waitForTimeout(1600); await p.screenshot({ path: `${out}/${h}-2.png` });
  await p.locator('.ca-parts button', { hasText: 'Size' }).first().tap(); await p.waitForTimeout(2200); await p.screenshot({ path: `${out}/${h}-3.png` });
  await b.close(); console.log('ok'); })();
