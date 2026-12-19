// Phone recordings of look c for the review page. Guarded by sp.cjs: every cart
// call is answered by a made-up cart in this script, nothing reaches the shop.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { guard } = require('./sp.cjs');
const { phone2x, context2x } = require('./phone2x.cjs');
const base = 'http://127.0.0.1:8098';
const OUT = path.join(__dirname, 'video');
fs.mkdirSync(OUT, { recursive: true });
const W = 390, H = 844;
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
const only = process.argv[2];

// A soft dot where the screen is touched, so a tap can be seen in the recording.
const FINGER = () => {
  const dot = document.createElement('div');
  dot.setAttribute('aria-hidden', 'true');
  dot.style.cssText = 'position:fixed;z-index:2147483647;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(26,22,20,.22);box-shadow:0 0 0 2px rgba(255,255,255,.75);pointer-events:none;opacity:0;transition:opacity .18s ease;will-change:transform,opacity';
  const place = (e) => { const t = e.touches[0] || e.changedTouches[0]; if (!t) return; dot.style.transform = `translate(${t.clientX}px, ${t.clientY}px)`; };
  const mount = () => { if (!dot.isConnected && document.body) document.body.appendChild(dot); };
  addEventListener('touchstart', (e) => { mount(); place(e); dot.style.opacity = '1'; }, { capture: true, passive: true });
  addEventListener('touchmove', place, { capture: true, passive: true });
  addEventListener('touchend', () => { setTimeout(() => { dot.style.opacity = '0'; }, 140); }, { capture: true, passive: true });
};

(async () => {
  const b = await chromium.launch();
  const clip = async (name, steps) => {
    if (only && only !== name) return;
    const errors = [];
    const dir = path.join(OUT, name + '-raw');
    fs.rmSync(dir, { recursive: true, force: true });
    // The phone's layout drawn at double size (see phone2x.cjs): the recorder captures one pixel per CSS pixel only.
    const ctx = await b.newContext({ ...context2x, userAgent: UA, recordVideo: { dir, size: { width: W * 2, height: H * 2 } } });
    const page = await ctx.newPage();
    const t0 = Date.now();
    await page.addInitScript(FINGER);
    await guard(page, errors);
    await phone2x(page);
    const client = await ctx.newCDPSession(page);
    const tools = {
      mark: null,
      start() { this.mark = (Date.now() - t0) / 1000; },
      wait: (ms) => page.waitForTimeout(ms),
      scroll: (y) => page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'smooth' }), y),
      async touch(x, y, hold = 90) {
        await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await page.waitForTimeout(hold);
        await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      },
      async tap(locator) {
        const box = await locator.boundingBox();
        if (!box) throw new Error('nothing to tap');
        await this.touch(box.x + box.width / 2, box.y + box.height / 2);
      },
      async drag(x1, y1, x2, y2, steps = 12) {
        await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
        for (let i = 1; i <= steps; i += 1) { await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + ((x2 - x1) * i) / steps, y: y1 + ((y2 - y1) * i) / steps }] }); await page.waitForTimeout(18); }
        await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      },
    };
    try { await steps(page, tools); } catch (e) { errors.push('STEP ' + String(e).slice(0, 300)); }
    const length = (Date.now() - t0) / 1000;
    await ctx.close();
    const raw = fs.readdirSync(dir).find((f) => f.endsWith('.webm'));
    const out = path.join(OUT, name + '.mp4');
    const from = Math.max(0, (tools.mark ?? 0) - 0.15);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', from.toFixed(2), '-i', path.join(dir, raw), '-an', '-vf', 'fps=30,scale=' + (process.env.OUTW || '720') + ':-2:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', process.env.CRF || '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
    console.log(name, 'seconds', (length - from).toFixed(1), 'size KB', Math.round(fs.statSync(out).size / 1024), 'errors', JSON.stringify(errors));
  };

  // A. Shop All: the cards arrive, the row slips away and returns, a colour is chosen, a gem is tapped.
  await clip('shop', async (page, t) => {
    await page.goto(base + '/jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await t.wait(1200);
    t.start();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await t.wait(2600);
    await t.scroll(760); await t.wait(1700);
    await t.scroll(430); await t.wait(1500);
    await t.scroll(0); await t.wait(1100);
    await t.tap(page.locator('.sp-rail button', { hasText: 'Green' }).first()); await t.wait(2300);
    const card = page.locator('.sp-card', { has: page.locator('.sp-gem') }).first();
    await t.tap(card.locator('.sp-gem').nth(3)); await t.wait(1500);
    await t.tap(card.locator('.sp-gem').nth(1)); await t.wait(1500);
    await t.tap(page.locator('.sp-rail button', { hasText: 'Pink' }).first()); await t.wait(2200);
    await t.tap(page.locator('.sp-rail button', { hasText: 'All' }).first()); await t.wait(1600);
  });

  // B. Swipe a card's photographs; three adds: the photograph goes to the bag and the dock counts up.
  await clip('add', async (page, t) => {
    await page.goto(base + '/jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await t.wait(2200);
    t.start();
    await t.wait(500);
    const strip = await page.locator('.sp-card .sp-strip').first().boundingBox();
    const y = strip.y + strip.height / 2;
    await t.drag(strip.x + strip.width - 24, y, strip.x + 22, y); await t.wait(1500);
    await t.drag(strip.x + strip.width - 24, y, strip.x + 22, y); await t.wait(1300);
    await t.drag(strip.x + 22, y, strip.x + strip.width - 24, y); await t.wait(1000);
    const adds = page.locator('.sp-addbtn');
    await t.tap(adds.nth(1)); await t.wait(2500);
    await t.tap(adds.nth(0)); await t.wait(2700);
    await t.scroll(250); await t.wait(1000);
    await t.tap(adds.nth(2)); await t.wait(3200);
  });

  // C. A piece opens out of its card; back; a piece in several colours takes each colour.
  await clip('piece', async (page, t) => {
    await page.goto(base + '/jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await t.wait(4200); // the product page's code arrives while the shop is quiet
    t.start();
    await t.wait(400);
    await t.scroll(640); await t.wait(1500);
    const idx = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('.sp-card')];
      return cards.findIndex((c) => { const r = c.getBoundingClientRect(); return !c.querySelector('.sp-gem') && r.top > 190 && r.bottom < innerHeight - 40; });
    });
    await t.tap(page.locator('.sp-card').nth(Math.max(0, idx)).locator('.sp-strip, .sp-photo').first()); await t.wait(2300);
    await t.scroll(560); await t.wait(2000);
    await t.scroll(0); await t.wait(900);
    await page.goBack(); await t.wait(2200);
  });

  // D. A piece in several colours: a gem on the card, the page in that colour, then each colour in turn.
  await clip('colour', async (page, t) => {
    await page.goto(base + '/jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await t.wait(4200);
    const band = page.locator('.sp-card', { hasText: 'Baguette Eternity Band' }).first();
    await band.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await t.wait(900);
    t.start();
    await t.wait(700);
    await t.tap(band.locator('.sp-gem').nth(2)); await t.wait(1500);
    await t.tap(band.locator('.sp-photo').first()); await t.wait(2400);
    await t.scroll(400); await t.wait(1400);
    await t.tap(page.locator('.nc-chip', { hasText: 'Emerald' }).first()); await t.wait(2300);
    await t.tap(page.locator('.nc-chip', { hasText: 'Ruby' }).first()); await t.wait(2300);
  });

  await b.close();
})();
