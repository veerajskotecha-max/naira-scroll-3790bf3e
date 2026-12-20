// Evidence for the critique of look c: phone screens at 3x, close crops of every
// small graphic blown up, and what the browser measures. Read only; guarded by
// sp.cjs (the bag is a made-up one held in this script).
//   node crit.cjs [outDir]      default: ./crit
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { guard } = require('./sp.cjs');
const base = 'http://127.0.0.1:8098';
const OUT = path.resolve(process.argv[2] || path.join(__dirname, 'crit'));
const ONLY = (process.argv[3] || '').split(',').filter(Boolean);
fs.mkdirSync(OUT, { recursive: true });
const W = 390, H = 844, DPR = 3;
const measures = {};
const facts = {};
const errorsAll = {};

// A crop of one element (CSS px box + pad), then blown up so one CSS px is
// ZOOM*DPR image px, with nearest-neighbour so the device pixels can be seen.
async function crop(page, name, box, pad = 6, zoom = 3) {
  if (!box || box.width < 1 || box.height < 1) { console.log('  (no box for', name + ')'); return; }
  const vp = page.viewportSize();
  const x = Math.max(0, box.x - pad), y = Math.max(0, box.y - pad);
  const clip = { x, y, width: Math.min(vp.width - x, box.width + pad * 2), height: Math.min(vp.height - y, box.height + pad * 2) };
  if (clip.width < 2 || clip.height < 2 || y >= vp.height || x >= vp.width) { console.log('  (off screen:', name, JSON.stringify(box) + ')'); return; }
  const raw = path.join(OUT, '_raw.png');
  await page.screenshot({ path: raw, clip });
  const out = path.join(OUT, name + '.png');
  const maxW = 1500;
  let z = zoom;
  while (clip.width * DPR * z > maxW && z > 1) z -= 1;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-vf', `scale=iw*${z}:ih*${z}:flags=neighbor`, out]);
  fs.unlinkSync(raw);
}
const boxOf = async (page, sel, nth = 0) => { const l = page.locator(sel).nth(nth); if (!(await l.count())) return null; return l.boundingBox(); };
const union = (boxes) => { const b = boxes.filter(Boolean); if (!b.length) return null; const x = Math.min(...b.map((r) => r.x)), y = Math.min(...b.map((r) => r.y)); return { x, y, width: Math.max(...b.map((r) => r.x + r.width)) - x, height: Math.max(...b.map((r) => r.y + r.height)) - y }; };

// What the browser says about every small thing on the screen.
const MEASURE = () => {
  const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  const lum = (c) => { const [r, g, b] = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
  const over = (top, under) => { const a = top[3] === undefined ? 1 : top[3]; return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)); };
  const groundOf = (el) => { const stack = []; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.length >= 3 && (c[3] === undefined || c[3] > 0)) { stack.push(c); if (c[3] === undefined || c[3] === 1) break; } } let g = [251, 243, 236]; for (const c of stack.reverse()) g = over(c, g); return g; };
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
  const name = (el) => (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 44);
  const path = (el) => { const parts = []; for (let n = el, i = 0; n && n.nodeType === 1 && i < 3; n = n.parentElement, i += 1) { const cls = (n.getAttribute('class') || '').split(/\s+/).filter((c) => /^(sp-|lk-|nc-|rn-|nf-)/.test(c)).slice(0, 2).join('.'); parts.unshift(n.tagName.toLowerCase() + (cls ? '.' + cls : '')); } return parts.join(' > '); };
  const r1 = (n) => Math.round(n * 100) / 100;
  const out = { viewport: [innerWidth, innerHeight], scrollWidth: document.documentElement.scrollWidth, targets: [], text: [], icons: [], marks: [] };
  // Tap targets.
  for (const el of document.querySelectorAll('a[href], button, [role="button"], [role="radio"], [role="tab"], input, select, summary')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    out.targets.push({ what: name(el), el: path(el), w: r1(r.width), h: r1(r.height), x: r1(r.left), y: r1(r.top), small: r.width < 44 || r.height < 44 });
  }
  // Text: size, weight, colour against its ground.
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!el || seen.has(el) || !node.nodeValue.trim() || !vis(el)) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    const col = rgb(cs.color);
    const ground = groundOf(el);
    const ink = over(col, ground);
    out.text.push({ says: node.nodeValue.trim().slice(0, 40), el: path(el), px: r1(parseFloat(cs.fontSize)), lh: cs.lineHeight, weight: cs.fontWeight, track: cs.letterSpacing, family: cs.fontFamily.split(',')[0].replace(/"/g, ''), upper: cs.textTransform === 'uppercase' || /^[A-Z0-9 %·+₹,.\-]+$/.test(node.nodeValue.trim()), contrast: ratio(ink, ground), opacity: cs.opacity });
  }
  // Icons: every svg, its drawn size and stroke.
  for (const svg of document.querySelectorAll('svg')) {
    if (!vis(svg)) continue;
    const r = svg.getBoundingClientRect();
    const cs = getComputedStyle(svg);
    const vb = (svg.getAttribute('viewBox') || '').split(/\s+/).map(Number);
    const sw = parseFloat(svg.getAttribute('stroke-width') || cs.strokeWidth || '0');
    const scale = vb.length === 4 && vb[2] ? r.width / vb[2] : 1;
    out.icons.push({ el: path(svg), cls: (svg.getAttribute('class') || '').replace(/lucide\s?/, '').slice(0, 30), w: r1(r.width), h: r1(r.height), x: r1(r.left), y: r1(r.top), strokeAttr: sw, strokePx: r1(sw * scale), halfPixelX: r1(r.left % 1), halfPixelY: r1(r.top % 1), color: cs.color });
  }
  // The look's own small marks.
  for (const el of document.querySelectorAll('.gm, .sp-line, .sp-line i, .sp-tabbar, .sp-dock__track, .sp-dock__track > i, .sp-dock__track > span, .lk-offerkey i, .nc-segs, .nc-segs > span, .rn-milestones__track, .rn-milestones__track > i, .sp-add, .sp-dock__open span, [class*="badge"], .nc-chip, .rn-tag')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    out.marks.push({ el: path(el), w: r1(r.width), h: r1(r.height), x: r1(r.left), y: r1(r.top), offW: el.offsetWidth, offH: el.offsetHeight, bg: cs.backgroundColor, border: cs.borderTopWidth + ' ' + cs.borderTopColor, shadow: cs.boxShadow.slice(0, 90), transform: cs.transform.slice(0, 60), radius: cs.borderTopLeftRadius });
  }
  return out;
};

(async () => {
  const b = await chromium.launch();
  const open = async (label, url, run, opts = {}) => {
    if (ONLY.length && !ONLY.includes(label)) return;
    const errors = [];
    const ctx = await b.newContext({ viewport: { width: opts.w || W, height: opts.h || H }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true, reducedMotion: opts.calm ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    await guard(page, errors, { cartDelay: 120 });
    page.on('console', async (m) => { if (m.type() !== 'error') return; let extra = ''; try { const a = await Promise.all(m.args().slice(1, 3).map((x) => x.jsonValue().catch(() => ''))); extra = ' | ' + a.map((v) => String(v).slice(0, 60)).join(' | '); } catch {} errors.push('console: ' + m.text().slice(0, 110) + extra); });
    await page.goto(base + url, { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(3000);
    try { await run(page); } catch (e) { errors.push('script: ' + String(e).slice(0, 200)); }
    errorsAll[label] = errors;
    console.log(label, JSON.stringify(errors));
    await ctx.close();
  };
  const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + '.png') });
  const measure = async (page, name) => { measures[name] = await page.evaluate(MEASURE); };
  const settle = (page, ms = 700) => page.waitForTimeout(ms);
  const scrollTo = async (page, y) => { await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y); await settle(page, 500); };

  // 1. Shop All, top of the page.
  await open('shop-top', '/jewellery?look=c', async (page) => {
    await shot(page, '01-shop-top');
    await measure(page, 'shop-top');
    facts['first-screen'] = await page.evaluate(() => {
      const r = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return { top: +b.top.toFixed(1), bottom: +b.bottom.toFixed(1), left: +b.left.toFixed(1), right: +b.right.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) }; };
      const rail = [...document.querySelectorAll('.sp-rail button')].map((b) => { const q = b.getBoundingClientRect(); return [+(q.left).toFixed(1), +(q.width).toFixed(1)]; });
      const tabs = [...document.querySelectorAll('.sp-tabs button')].map((b) => { const q = b.getBoundingClientRect(); const pre = getComputedStyle(b, '::before'); return [b.textContent.trim().slice(0, 14), +(q.width).toFixed(1), pre.content !== 'none' ? pre.width : '']; });
      const plates = [...document.querySelectorAll('.sp-card span.pointer-events-none')].map((el) => el.textContent.trim());
      return { header: r('header'), sticky: r('.sp-sticky'), offerkey: r('.lk-offerkey'), h1: r('.sp-head h1'), firstPhoto: r('.sp-card .sp-photo'), filter: r('.sp-sticky ~ div'), rail: r('.sp-rail'), railButtons: rail, tabs, plates, railW: getComputedStyle(document.querySelector('.sp-rail button')).width };
    });
    await crop(page, 'z-header', await boxOf(page, 'header'), 0, 2);
    await crop(page, 'z-strip', await boxOf(page, '[data-announcement]'), 0, 3);
    await crop(page, 'z-rail', await boxOf(page, '.sp-rail'), 4, 2);
    await crop(page, 'z-rail-first4', union([await boxOf(page, '.sp-rail button', 0), await boxOf(page, '.sp-rail button', 3)]), 4, 4);
    await crop(page, 'z-rail-gem-gold', await boxOf(page, '.sp-rail button .gm', 1), 8, 8);
    await crop(page, 'z-rail-gem-all', await boxOf(page, '.sp-rail button .gm', 0), 8, 8);
    await crop(page, 'z-rail-gem-pearl', await boxOf(page, '.sp-rail button .gm', 3), 8, 8);
    await crop(page, 'z-tabs', await boxOf(page, '.sp-tabs'), 6, 2);
    await crop(page, 'z-offerkey', await boxOf(page, '.lk-offerkey'), 6, 3);
    await crop(page, 'z-card-1', await boxOf(page, '.sp-card', 0), 2, 2);
    await crop(page, 'z-card-add', await boxOf(page, '.sp-card .sp-add', 0), 10, 6);
    await crop(page, 'z-card-heart', await boxOf(page, '.sp-card .sp-heart', 0), 2, 6);
    const tag = page.locator('.sp-card span.pointer-events-none').first();
    if (await tag.count()) await crop(page, 'z-card-tag', await tag.boundingBox(), 10, 6);
    // A colour chosen on the rail.
    await page.locator('.sp-rail button').nth(4).tap();
    await settle(page, 1400);
    await shot(page, '02-shop-colour-chosen');
    await measure(page, 'shop-colour-chosen');
    await crop(page, 'z-rail-chosen', await boxOf(page, '.sp-rail'), 4, 2);
    await crop(page, 'z-rail-gem-chosen', await boxOf(page, '.sp-rail button[aria-pressed="true"]'), 4, 6);
    await crop(page, 'z-tabs-chosen', await boxOf(page, '.sp-sticky'), 2, 2);
  });

  // 2. Shop All, further down: cards with gems, swipe marks, the sticky row.
  await open('shop-grid', '/jewellery?look=c', async (page) => {
    for (const y of [500, 1000, 1500, 2000, 1900]) await scrollTo(page, y);
    facts['sticky-scrolled'] = await page.evaluate(() => { const h = document.querySelector('header').getBoundingClientRect(); const s = document.querySelector('.sp-sticky').getBoundingClientRect(); return { headerBottom: h.bottom, stickyTop: s.top, away: document.querySelector('.sp-sticky').hasAttribute('data-away') }; });
    await shot(page, '03-shop-grid');
    await measure(page, 'shop-grid');
    const gems = page.locator('.sp-card:has(.sp-gem)').first();
    if (await gems.count()) {
      await gems.scrollIntoViewIfNeeded();
      await settle(page, 900);
      await shot(page, '04-shop-card-with-gems');
      await crop(page, 'z-card-gems', await gems.boundingBox(), 2, 2);
      const row = gems.locator('[role="group"]');
      await crop(page, 'z-card-gemrow', await row.boundingBox(), 2, 6);
      await gems.locator('.sp-gem').nth(1).tap();
      await settle(page, 1200);
      await crop(page, 'z-card-gemrow-second', await row.boundingBox(), 2, 6);
    }
    // Every card in the shop: does any colour row run past its card?
    for (let i = 0; i < 30; i += 1) {
      const more = page.locator('button:has-text("SHOW MORE")').first();
      if (!(await more.count())) break;
      await more.scrollIntoViewIfNeeded();
      await more.tap();
      await settle(page, 350);
    }
    facts['colour-rows'] = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('.sp-card')];
      const rows = cards.map((card) => { const row = card.querySelector('[role="group"]'); if (!row) return null; const c = card.getBoundingClientRect(); const kids = [...row.children].map((k) => k.getBoundingClientRect().right); const word = row.querySelector('.sp-gemname'); return { name: (card.querySelector('h3') || {}).textContent, marks: row.querySelectorAll('.sp-gem').length, more: (row.querySelector('a') || {}).textContent || '', word: word ? word.textContent : '', cut: word ? word.scrollWidth > word.clientWidth + 0.5 : false, over: +(Math.max(...kids) - c.right).toFixed(1), firstMarkLeft: +(row.querySelector('.gm').getBoundingClientRect().left - c.left).toFixed(1) }; }).filter(Boolean);
      const by = {}; for (const r of rows) by[r.marks + (r.more ? r.more : '')] = (by[r.marks + (r.more ? r.more : '')] || 0) + 1;
      const words = {}; for (const r of rows) words[r.word] = (words[r.word] || 0) + 1;
      return { cards: cards.length, withColours: rows.length, by, words, overflowing: rows.filter((r) => r.over > 0.5), cutWords: rows.filter((r) => r.cut).map((r) => r.name + ': ' + r.word), firstMarkLeft: [...new Set(rows.map((r) => r.firstMarkLeft))], withMore: rows.filter((r) => r.more).map((r) => r.name + ' ' + r.more) };
    });
    const lined = page.locator('.sp-card:has(.sp-line[data-parts])').first();
    if (await lined.count()) {
      await lined.scrollIntoViewIfNeeded();
      await settle(page, 900);
      const b0 = await lined.boundingBox();
      await crop(page, 'z-card-swipe-line', { x: b0.x, y: b0.y + b0.width - 14, width: b0.width, height: 24 }, 2, 5);
    }
  });

  // 3. Three pieces added: the fly, the dock at each step.
  await open('shop-add', '/jewellery?look=c', async (page) => {
    const adds = page.locator('.sp-addbtn');
    const n = Math.min(3, await adds.count());
    for (let i = 0; i < n; i += 1) {
      await adds.nth(i).scrollIntoViewIfNeeded();
      await adds.nth(i).tap();
      await settle(page, 1700);
      await shot(page, `05-dock-${i + 1}`);
      await crop(page, `z-dock-${i + 1}`, await boxOf(page, '.sp-dock'), 0, 2);
      await crop(page, `z-dock-track-${i + 1}`, await boxOf(page, '.sp-dock__track'), 8, 4);
    }
    await measure(page, 'shop-dock');
    facts['dock'] = await page.evaluate(() => { const d = document.querySelector('.sp-dock'); const t = d.querySelector('.sp-dock__track'); return { h: d.getBoundingClientRect().height, head: d.querySelector('.sp-dock__head').innerText, sub: d.querySelector('.sp-dock__sub').innerText, p: t.style.getPropertyValue('--p'), stops: [...t.querySelectorAll('i')].map((i) => { const q = i.getBoundingClientRect(); return [+(q.left).toFixed(2), +(q.top).toFixed(2), +(q.width).toFixed(2), i.hasAttribute('data-reached')]; }), track: (() => { const q = t.getBoundingClientRect(); return [q.top, q.height]; })() }; });
    await crop(page, 'z-dock-button', await boxOf(page, '.sp-dock__open'), 6, 6);
    await crop(page, 'z-header-bag-count', await boxOf(page, 'header'), 0, 3);
    await crop(page, 'z-card-added', await boxOf(page, '.sp-card', 2), 2, 2);
  });

  // 4. The menu.
  await open('menu', '/jewellery?look=c', async (page) => {
    await page.locator('button[aria-label*="menu" i]').first().tap();
    await settle(page, 1500);
    await shot(page, '06-menu');
    await measure(page, 'menu');
  });

  // 5. The product page, a piece in several colours.
  await open('pdp', '/jewellery/baguette-eternity-band?look=c', async (page) => {
    await shot(page, '07-pdp-top');
    await measure(page, 'pdp-top');
    await crop(page, 'z-pdp-segs', await boxOf(page, '.nc-segs'), 8, 5);
    await scrollTo(page, 420);
    await shot(page, '08-pdp-choices');
    await measure(page, 'pdp-choices');
    const chips = page.locator('.nc-chip');
    const first = await chips.first().boundingBox();
    const last = await chips.nth(Math.min(3, (await chips.count()) - 1)).boundingBox();
    await crop(page, 'z-pdp-colour-chips', union([first, last]), 6, 3);
    await crop(page, 'z-pdp-chip-chosen', await boxOf(page, '.nc-chip[aria-checked="true"]'), 6, 6);
    await crop(page, 'z-pdp-chip-plain', await boxOf(page, '.nc-chip[aria-checked="false"]'), 6, 6);
    await crop(page, 'z-pdp-buybar', await boxOf(page, '.rn-bar'), 0, 2);
    await crop(page, 'z-pdp-header-scrolled', await boxOf(page, 'header'), 0, 2);
    const ship = page.locator('.rn-ship').first();
    if (await ship.count()) { await ship.scrollIntoViewIfNeeded(); await settle(page, 500); await crop(page, 'z-pdp-ship', await ship.boundingBox(), 6, 4); }
    const ptag = page.locator('.rn-tag').first();
    if (await ptag.count()) { await scrollTo(page, 0); await crop(page, 'z-pdp-tag', await ptag.boundingBox(), 8, 6); }
    await scrollTo(page, 900);
    await shot(page, '09-pdp-offers');
    await measure(page, 'pdp-offers');
    await crop(page, 'z-pdp-milestones', await boxOf(page, '.rn-milestones'), 6, 3);
    facts['pdp-steps'] = await page.evaluate(() => { const t = document.querySelector('.rn-milestones__track'); if (!t) return null; const q = t.getBoundingClientRect(); return { track: [q.top, q.height], stops: [...t.querySelectorAll('i')].map((i) => { const b = i.getBoundingClientRect(); return [+(b.left + b.width / 2).toFixed(2), +(b.top).toFixed(2), +(b.width).toFixed(2)]; }), rungs: [...document.querySelectorAll('.rn-milestones__rungs li')].map((li) => { const b = li.getBoundingClientRect(); return +(b.left + b.width / 2).toFixed(2); }) }; });
    await scrollTo(page, 1500);
    await shot(page, '10-pdp-lower');
    await scrollTo(page, 2300);
    await shot(page, '11-pdp-lower-2');
    await measure(page, 'pdp-lower');
  });

  // 6. A piece in one colour, a ring that needs a size.
  await open('pdp-ring', '/jewellery/mesh-band-ring?look=c', async (page) => {
    await scrollTo(page, 380);
    await shot(page, '12-pdp-ring-choices');
    await measure(page, 'pdp-ring');
  });

  // 7. A category page, and the narrowest phone.
  await open('rings', '/jewellery/collections/rings?look=c', async (page) => { await shot(page, '13-rings-top'); await measure(page, 'rings'); });
  await open('shop-360', '/jewellery?look=c', async (page) => { await shot(page, '14-shop-360'); await measure(page, 'shop-360'); await crop(page, 'z-rail-360', await boxOf(page, '.sp-rail'), 4, 2); }, { w: 360, h: 760 });

  // 8. What moves: the bezel on the bag as a piece lands, the points of light
  //    as an offer is earned. Frames taken as fast as the browser gives them.
  const burst = async (page, name, clip, n = 10, gap = 30) => { for (let i = 0; i < n; i += 1) { await page.screenshot({ path: path.join(OUT, `${name}-${String(i + 1).padStart(2, '0')}.png`), clip }); await page.waitForTimeout(gap); } };
  await open('sparks', '/jewellery?look=c', async (page) => {
    const adds = page.locator('.sp-addbtn');
    await adds.nth(0).scrollIntoViewIfNeeded();
    await adds.nth(0).tap();
    await page.waitForTimeout(380);
    await burst(page, 'z-ring', { x: 270, y: 34, width: 120, height: 80 }, 10, 20);
    await settle(page, 1600);
    await adds.nth(1).tap();
    await page.waitForTimeout(420);
    await burst(page, 'z-spark', { x: 0, y: H - 210, width: W, height: 210 }, 14, 20);
    await settle(page, 1200);
    await crop(page, 'z-header-bag-2', await boxOf(page, 'header button[aria-label="Open cart"]'), 6, 8);
    await page.locator('.sp-card .sp-heart').first().tap();
    await settle(page, 900);
    await crop(page, 'z-header-right', union([await boxOf(page, 'header button[aria-label="Open wishlist"]'), await boxOf(page, 'header button[aria-label="Open cart"]')]), 4, 6);
  });

  // 9. The same shop for a shopper who asks for less motion: nothing moves,
  //    every state is still said.
  await open('calm', '/jewellery?look=c', async (page) => {
    await shot(page, '15-shop-calm');
    await page.locator('.sp-rail button').nth(4).tap();
    await settle(page, 300);
    await crop(page, 'z-rail-calm-chosen', await boxOf(page, '.sp-rail'), 4, 2);
    await measure(page, 'shop-calm');
  }, { calm: true });

  const keep = (file, fresh) => { let old = {}; try { old = JSON.parse(fs.readFileSync(path.join(OUT, file), 'utf8')); } catch {} fs.writeFileSync(path.join(OUT, file), JSON.stringify({ ...old, ...fresh }, null, 1)); };
  keep('measures.json', measures);
  keep('errors.json', errorsAll);
  keep('facts.json', facts);
  await b.close();
  console.log('written to', OUT);
})();
