// Looks at the review page itself, from disk, at phone and desktop size.
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(process.argv[2] || '../showpiece2'); const OUT = process.argv[3] || 'page'; fs.mkdirSync(OUT, { recursive: true });
const T = { '.html': 'text/html', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } const size = fs.statSync(f).size; const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''); const h = { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'accept-ranges': 'bytes' }; if (m) { const a = +m[1], b = m[2] ? +m[2] : size - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r); } else { r.writeHead(200, { ...h, 'content-length': size }); fs.createReadStream(f).pipe(r); } }).listen(8095, '127.0.0.1');
(async () => {
  const b = await chromium.launch();
  const run = async (name, w, h, dpr, scheme, mobile) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, colorScheme: scheme, isMobile: mobile, hasTouch: mobile });
    const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    await page.goto('http://127.0.0.1:8095/', { waitUntil: 'networkidle', timeout: 45000 }).catch((e) => errors.push(String(e).slice(0, 90)));
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${OUT}/${name}-0.png` });
    const facts = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth, tall: document.documentElement.scrollHeight, font: document.fonts.check('20px "Cormorant Garamond"') && document.fonts.check('16px Jost'), small: [...new Set([...document.querySelectorAll('body *')].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => parseFloat(getComputedStyle(e).fontSize)).filter((x) => x < 14))], broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getAttribute('src')).map((i) => i.src) }));
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/${name}-full.png`, fullPage: true });
    if (name === 'light') {
      await page.locator('.wall button[data-k="gold"]').tap(); await page.waitForTimeout(900); await page.screenshot({ path: `${OUT}/gold.png` });
      await page.locator('.shot[data-side="new"]').nth(3).tap(); await page.waitForTimeout(600); await page.screenshot({ path: `${OUT}/big.png` });
      await page.locator('#big button[data-side="now"]').tap(); await page.waitForTimeout(400); facts.big = await page.evaluate(() => document.getElementById('big-img').getAttribute('src')); await page.locator('[data-close]').tap(); facts.closed = await page.evaluate(() => !document.getElementById('big').open);
      await page.evaluate(() => document.querySelector('.clip video').scrollIntoView({ block: 'center' })); await page.waitForTimeout(2500); facts.playing = await page.evaluate(() => [...document.querySelectorAll('video')].map((v) => !v.paused && v.currentTime > 0.5)); await page.screenshot({ path: `${OUT}/clip.png` });
      await page.locator('#next').tap(); await page.waitForTimeout(700); await page.evaluate(() => document.getElementById('strip').scrollIntoView({ block: 'center' })); await page.waitForTimeout(2200); facts.playing2 = await page.evaluate(() => [...document.querySelectorAll('video')].map((v) => !v.paused && v.currentTime > 0.3)); await page.screenshot({ path: `${OUT}/clip2.png` });
    }
    console.log(name, JSON.stringify(facts), JSON.stringify(errors)); await ctx.close();
  };
  await Promise.all([run('light', 390, 844, 2, 'light', true), run('dark', 390, 844, 1, 'dark', true), run('desk', 1280, 800, 1, 'light', false), run('small', 360, 640, 1, 'light', true)]);
  await b.close(); srv.close();
})();
