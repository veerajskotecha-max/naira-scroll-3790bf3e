// A targeted look at one clip in the viewport (the full-page capture drew the video layers at the wrong size).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const http = require('http');
const ROOT = path.join(__dirname, '..', 'showpiece');
const skeleton = (body) => '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>' + body + '</body></html>';
const types = { '.mp4': 'video/mp4', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(skeleton(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'))); return; }
  const file = path.join(ROOT, url);
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end('no'); return; }
  const data = fs.readFileSync(file);
  const range = req.headers.range && /bytes=(\d+)-(\d*)/.exec(req.headers.range);
  if (range) { const s = Number(range[1]); const e = range[2] ? Number(range[2]) : data.length - 1; res.writeHead(206, { 'content-type': types[path.extname(file)], 'content-range': `bytes ${s}-${e}/${data.length}`, 'accept-ranges': 'bytes', 'content-length': e - s + 1 }); res.end(data.subarray(s, e + 1)); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'accept-ranges': 'bytes', 'content-length': data.length }); res.end(data);
});
server.listen(8097, '127.0.0.1', async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:8097/', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  await page.locator('video[data-clip]').nth(0).evaluate((v) => v.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(3200);
  const facts = await page.evaluate(() => [...document.querySelectorAll('video[data-clip]')].map((v) => { const r = v.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), vw: v.videoWidth, vh: v.videoHeight, paused: v.paused, t: +v.currentTime.toFixed(1), ready: v.readyState }; }));
  console.log(JSON.stringify(facts));
  await page.screenshot({ path: path.join(__dirname, 'pagecheck', 'clip-view.png') });
  await b.close();
  server.close();
});
