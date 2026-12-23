// A shopper lands and flicks down the page while the phone is still busy. How long do cards stand empty on screen?
//   node fling.cjs <label> <base url> <path> [first flick at ms] [processor slowed by]
// Guarded by sp.cjs. Writes film/<label>/NNNNN.jpg and prints how much of the shown grid was empty, frame by frame.
const { chromium } = require('playwright'); const fs = require('fs'); const { guard } = require('./sp.cjs');
(async () => {
  const [label, base, path, first = '1500', slow = '4'] = process.argv.slice(2);
  const dir = `film/${label}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Mobile Safari/537.36' });
  const page = await ctx.newPage(); const errors = []; await guard(page, errors);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 90, downloadThroughput: 4e6 / 8, uploadThroughput: 2e6 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(slow) });
  const frames = [];
  cdp.on('Page.screencastFrame', (f) => { frames.push({ at: f.metadata.timestamp, y: f.metadata.scrollOffsetY, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.enable'); await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 60, everyNthFrame: 1 });
  await page.goto(base + path, { waitUntil: 'commit', timeout: 60000 });
  const nav = await page.evaluate(() => performance.timeOrigin / 1000);
  const until = nav * 1000 + Number(first) - Date.now(); if (until > 0) await page.waitForTimeout(until);
  // A thumb: down, eight quick moves of 500px in all, up. The page runs on from there by itself.
  const flick = async () => { const send = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y === null ? [] : [{ x: 195, y }] }); await send('touchStart', 720); for (let i = 1; i <= 8; i++) { await send('touchMove', 720 - (500 * i) / 8); await page.waitForTimeout(8); } await send('touchEnd', null); };
  for (let i = 0; i < 5; i++) { await flick(); await page.waitForTimeout(420); }
  await page.waitForTimeout(700);
  await cdp.send('Page.stopScreencast');
  for (const f of frames) if (f.at >= nav) fs.writeFileSync(`${dir}/${String(Math.max(0, Math.round((f.at - nav) * 1000))).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64'));
  const end = await page.evaluate(() => ({ y: Math.round(scrollY), cards: document.querySelectorAll('.sp-card').length }));
  fs.writeFileSync(`film/${label}.json`, JSON.stringify({ frames: frames.filter((f) => f.at >= nav).map((f) => ({ ms: Math.round((f.at - nav) * 1000), y: f.y })), errors }));
  console.log(label, JSON.stringify(end), 'frames', frames.length, 'errors', errors.length);
  await b.close();
})();
