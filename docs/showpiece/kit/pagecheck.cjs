// One look at the review page before publishing: wrapped in the publish skeleton, at phone and desktop widths.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const http = require('http');
const ROOT = path.join(__dirname, '..', 'showpiece');
const OUT = path.join(__dirname, 'pagecheck');
const skeleton = (body) => '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>' + body + '</body></html>';
const types = { '.html': 'text/html', '.mp4': 'video/mp4', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/' || url === '/index.html') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(skeleton(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'))); return; }
  const file = path.join(ROOT, url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end('no'); return; }
  const data = fs.readFileSync(file);
  const range = req.headers.range && /bytes=(\d+)-(\d*)/.exec(req.headers.range);
  if (range) { const s = Number(range[1]); const e = range[2] ? Number(range[2]) : data.length - 1; res.writeHead(206, { 'content-type': types[path.extname(file)], 'content-range': `bytes ${s}-${e}/${data.length}`, 'accept-ranges': 'bytes', 'content-length': e - s + 1 }); res.end(data.subarray(s, e + 1)); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'accept-ranges': 'bytes', 'content-length': data.length }); res.end(data);
});
server.listen(8097, '127.0.0.1', async () => {
  const b = await chromium.launch();
  const run = async (name, opts) => {
    const errors = [];
    const ctx = await b.newContext({ viewport: { width: opts.w, height: opts.h }, deviceScaleFactor: 1, colorScheme: opts.dark ? 'dark' : 'light', isMobile: opts.w < 600, hasTouch: opts.w < 600, reducedMotion: opts.calm ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push('pageerror ' + String(e).slice(0, 200)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console ' + m.text().slice(0, 200)); });
    page.on('requestfailed', (r) => errors.push('failed ' + r.url().slice(0, 120)));
    await page.goto('http://127.0.0.1:8097/', { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    // Walk down the page so lazy pictures load and the clips get their turn.
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const states = [];
    for (let y = 0; y < total; y += Math.round(opts.h * 0.6)) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(350);
      states.push(await page.evaluate(() => [...document.querySelectorAll('video[data-clip]')].map((v) => (v.paused ? '.' : 'P')).join('')));
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    const facts = await page.evaluate(() => {
      const de = document.documentElement;
      const small = [...document.querySelectorAll('body *')].filter((el) => el.children.length === 0 && el.textContent.trim() && parseFloat(getComputedStyle(el).fontSize) < 12).map((el) => el.textContent.trim().slice(0, 30));
      const fonts = [...new Set([...document.querySelectorAll('h1, h2, h3, p')].map((el) => getComputedStyle(el).fontFamily.split(',')[0]))];
      const wide = [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > de.clientWidth + 1).map((el) => el.tagName + '.' + el.className).slice(0, 8);
      return { sideways: de.scrollWidth > de.clientWidth, scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, height: de.scrollHeight, smallText: small, fonts, wide, imgs: [...document.images].map((i) => i.complete && i.naturalWidth > 0).filter((x) => !x).length, loadedFonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family + ' ' + f.weight) };
    });
    await page.screenshot({ path: path.join(OUT, name + '.png'), fullPage: true });
    console.log(name, JSON.stringify(facts));
    console.log('  clips while scrolling', states.join(' '), '| errors', JSON.stringify(errors));
    await ctx.close();
  };
  await run('phone-light', { w: 390, h: 844 });
  await run('phone-dark', { w: 390, h: 844, dark: true });
  await run('desk-light', { w: 1280, h: 900 });
  await run('phone-calm', { w: 390, h: 844, calm: true });
  await b.close();
  server.close();
});
