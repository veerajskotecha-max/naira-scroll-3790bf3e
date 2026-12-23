// Phone recordings of look c for the review page. Guarded by sp.cjs: every cart
// call is answered by a made-up cart in this script, nothing reaches the shop.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { guard } = require('./sp.cjs');
const { phone2x, context2x } = require('./phone2x.cjs');
const base = 'http://127.0.0.1:8098';
const OUT = path.join(__dirname, 'video3'); // the round with real stones, 23 Dec 2026
fs.mkdirSync(OUT, { recursive: true });
const W = 390, H = 844;
const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
const only = process.argv[2]; // shop | add | page | bag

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
    await page.reload({ waitUntil: 'domcontentloaded' });
    /* The clip begins with the page's first picture, not with the blank screen before it. */
    await page.waitForFunction(() => { const im = document.querySelector('.sp-card img'); return !!document.querySelector('.sp-rail') && im && im.complete && im.naturalWidth > 0; }, null, { timeout: 15000 });
    t.start();
    await t.wait(2300);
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

  const bagOpen = async (page) => page.locator('[data-bag-foot]').first().isVisible().catch(() => false);
  const say = async (page, label) => {
    const s = await page.evaluate(() => {
      const el = document.querySelector('[data-bag-foot]')?.closest('[role="dialog"]');
      if (!el) return 'bag closed';
      const one = (sel) => { const x = el.querySelector(sel); return x ? x.innerText.replace(/\s+/g, ' ').trim() : '-'; };
      const list = el.querySelector('[data-bag-list]');
      return `stack: ${one('[data-stack="bag"]')} || gift: ${one('[data-gift-card]')} || goes: ${one('[data-goes-with]').slice(0, 200)} || total: ${one('[data-checkout]')} || scroll ${list ? list.scrollTop + '/' + (list.scrollHeight - list.clientHeight) : '-'}`;
    });
    console.log('  [' + label + ']', s);
  };

  // E. The bag fills: one piece from its page, then one-tap picks inside the bag until the free chain is earned.
  //    NEVER taps Buy now or Checkout. Every cart call is answered by the guard's made-up cart.
  await clip('bag', async (page, t) => {
    const start = process.env.START || 'baguette-tennis-necklace?colour=emerald';
    await page.goto(base + '/jewellery/' + start + (start.includes('?') ? '&' : '?') + 'look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await t.wait(2600);
    const add = page.locator('#product-actions button', { hasText: /Add to bag/i }).first();
    const y = await add.evaluate((el) => el.getBoundingClientRect().top + scrollY);
    await page.evaluate((yy) => window.scrollTo({ top: Math.max(0, yy - 620), behavior: 'instant' }), y);
    await t.wait(900);
    t.start();
    await t.wait(500);
    await t.scroll(Math.max(0, y - 300)); await t.wait(2100);
    await t.tap(add); await t.wait(1500);
    if (!(await bagOpen(page))) { await t.tap(page.locator('nav button[aria-label*="bag" i], header button[aria-label*="bag" i], button[aria-label*="cart" i]').last()); }
    await t.wait(2300);
    await say(page, 'one piece');
    const picks = page.locator('[data-goes-with] [data-goes] button');
    const max = Number(process.env.PICKS || 3);
    for (let i = 0; i < max; i++) {
      if (!(await picks.count())) break;
      await t.tap(picks.first()); await t.wait(i === max - 1 ? 2600 : 2500);
      await say(page, 'after pick ' + (i + 1));
    }
    // the gift's card, where the list ends
    const list = await page.locator('[data-bag-list]').first().boundingBox();
    if (list) { await t.drag(195, list.y + list.height - 90, 195, list.y + 110, 16); await t.wait(2200); }
    await say(page, 'end');
  });

  // C. A colour is picked on a card, the photo grows into the piece's page in that colour, each colour is tried,
  //    then the promises, the offer row and the bar. NEVER taps Buy now or Checkout.
  await clip('page', async (page, t) => {
    await page.goto(base + '/jewellery?look=c', { waitUntil: 'networkidle', timeout: 90000 });
    await t.wait(3600); // the product page's code arrives while the shop is quiet
    const card = page.locator('.sp-card', { hasText: process.env.PIECE || 'Baguette Huggies' }).first();
    await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await t.wait(900);
    t.start();
    await t.wait(600);
    await t.tap(card.locator('.sp-gem').nth(2)); await t.wait(1300);
    await t.tap(card.locator('.sp-photo').first()); await t.wait(2200);
    const abs = (sel) => page.evaluate((q) => { const el = document.querySelector(q); if (!el) return null; const r = el.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY }; }, sel);
    const chip = await abs('.nc-chip');
    await t.scroll(Math.max(0, chip.top - 560)); await t.wait(1300);
    for (const name of (process.env.COLOURS || 'Amethyst,Crystal').split(',')) {
      const c = page.locator('.nc-chip', { hasText: name }).first();
      if (await c.count()) { await t.tap(c); await t.wait(1900); }
    }
    const btn = await abs('#product-actions > button');
    await t.scroll(btn.top - 330); await t.wait(2300);
    await t.scroll(btn.bottom + 90); await t.wait(2300);
  });

  await b.close();
})();
