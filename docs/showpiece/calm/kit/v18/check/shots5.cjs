/* AT=4826 node q/shots5.cjs <out> <handles…> : the grid of photographs on a computer */
const { chromium } = require('playwright'); const fs = require('fs'); const [out, ...H] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  for (const h of H) { await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${process.env.AT || 4826}/#${h}`); await p.waitForSelector('.ca-shots li'); await p.evaluate(async () => { for (const i of document.querySelectorAll('.ca-shots img')) { i.loading = 'eager'; } await new Promise((r) => setTimeout(r, 900)); }); const e = await p.$('.ca-shots'); await e.screenshot({ path: `${out}/${h}.jpg`, type: 'jpeg', quality: 88 }); }
  console.log('errors', errs); await b.close(); })();
