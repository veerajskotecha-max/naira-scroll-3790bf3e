/* node q/bn2.cjs <out folder> <handle>   the page after "Try it on" on the owner's phone (393×746): version 17 (port 4825) and now (4826): the whole look, from close by, the size */
const { chromium } = require('playwright'); const fs = require('fs'); const [out, h] = process.argv.slice(2);
(async () => { fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(); const open = async (at) => { const c = await b.newContext({ viewport: { width: 393, height: 746 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await c.newPage(); p.setDefaultTimeout(8000); await p.goto(`http://127.0.0.1:${at}/#${h}`); await p.waitForTimeout(1800); await p.locator('.ca-parts button', { hasText: 'Try it on' }).first().tap(); return p; };
  const was = await open(4825); await was.waitForTimeout(3600); await was.screenshot({ path: `${out}/${h}-was.png` });
  const now = await open(4826); await now.waitForTimeout(4600); await now.screenshot({ path: `${out}/${h}-whole.png` });
  await now.getByText('See it closer').first().tap(); await now.waitForTimeout(1800); await now.screenshot({ path: `${out}/${h}-close.png` });
  await now.locator('.ca-parts button', { hasText: 'Size' }).first().tap(); await now.waitForTimeout(2400); await now.screenshot({ path: `${out}/${h}-size.png` });
  await b.close(); console.log('ok'); })();
