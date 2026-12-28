/* AT=4826 node q/pricewords.cjs : the small words beside every price, all pieces */
const { chromium } = require('playwright'); const fs = require('fs'); const [part, of] = process.argv.slice(2).map(Number);
const H = JSON.parse(fs.readFileSync('app3/src/more.json')).map((p) => p.handle).filter((_, i) => i % of === part);
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); const p = await c.newPage(); await p.route('**/*.{webp,mp4,jpg,png}', (r) => r.abort()); const W = {};
  for (const x of H) { await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${process.env.AT || 4826}/#${x}`); await p.waitForSelector('.ca-first__foot .ca-price small', { state: 'attached' }); const t = await p.$eval('.ca-first__foot .ca-price small', (e) => e.textContent); (W[t] ??= []).push(x); }
  for (const [t, v] of Object.entries(W)) console.log(JSON.stringify(t), v.length, v.slice(0, 2).join(' ')); await b.close(); })();
