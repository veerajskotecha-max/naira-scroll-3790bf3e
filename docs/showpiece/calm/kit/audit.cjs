/*
  Goes over the finished pages: node audit.cjs <w>x<h> [handles…]
  sideways scrolling, letters under 12px, touch areas under 44px, weak contrast, pictures that did not come,
  things without a name.
*/
const { chromium } = require('playwright');
const fs = require('fs');
const [size, ...only] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const all = JSON.parse(fs.readFileSync(__dirname + '/../app3/src/calm.json')).filter((p) => p.jewel).map((p) => p.handle);
const look = () => {
  const out = [];
  const root = document.scrollingElement;
  if (root.scrollWidth > innerWidth) out.push(`sideways ${root.scrollWidth}`);
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none') return null;
    for (let e = el; e; e = e.parentElement) if (getComputedStyle(e).opacity === '0' || e.inert) return null;
    return r;
  };
  const lum = (c) => {
    const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  const back = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const b = getComputedStyle(e).backgroundColor;
      if (b && !/, 0\)$/.test(b) && b !== 'transparent') return b;
    }
    return 'rgb(255,255,255)';
  };
  const top = document.querySelector('.ca-over, .ca-view') || document;
  for (const el of top.querySelectorAll('*')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (el.closest('.ca-sr, script, style, title, head, svg')) continue;
    const r = vis(el);
    if (!r) continue;
    const s = getComputedStyle(el);
    const t = el.textContent.trim().slice(0, 30);
    if (parseFloat(s.fontSize) < 12) out.push(`small letters ${s.fontSize} "${t}"`);
    const [a, b] = [lum(s.color), lum(back(el))];
    const k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (k < 4.5 && !el.closest(':disabled')) out.push(`contrast ${k.toFixed(2)} "${t}"`);
    if (el.scrollWidth > el.clientWidth + 1 && s.overflow !== 'visible' && s.textOverflow !== 'ellipsis' && !/auto|scroll/.test(s.overflowX)) out.push(`cut off "${t}"`);
  }
  for (const el of top.querySelectorAll('button, a, input')) {
    const r = vis(el);
    if (!r) continue;
    const a = getComputedStyle(el, '::after');
    let [x0, y0, x1, y1] = [r.left, r.top, r.right, r.bottom];
    if (el.classList.contains('ca-link') || el.classList.contains('ca-first__more')) {
      const [t, rr, bb, l] = [a.top, a.right, a.bottom, a.left].map(parseFloat);
      [x0, y0, x1, y1] = [x0 + l, y0 + t, x1 - rr, y1 - bb];
    }
    const name = (el.getAttribute('aria-label') || el.textContent || (el.labels && el.labels[0] && el.labels[0].textContent) || '').trim();
    if (!name) out.push('no name: ' + el.outerHTML.slice(0, 80));
    if (x1 - x0 < 43.5 || y1 - y0 < 43.5) out.push(`touch ${(x1 - x0).toFixed(0)}x${(y1 - y0).toFixed(0)} "${name.slice(0, 34)}"`);
  }
  for (const img of top.querySelectorAll('img')) {
    const r = vis(img);
    if (r && r.bottom > 0 && r.top < innerHeight && !(img.complete && img.naturalWidth)) out.push('picture missing ' + img.src.split('/').pop());
  }
  return out;
};
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 700, hasTouch: w < 700 });
  const queue = only.length ? [...only] : [...all];
  const said = new Map();
  let n = 0;
  const note = (x, list) => list.forEach((l) => said.set(l, [...(said.get(l) || []), x]));
  await Promise.all([0, 1, 2].map(async () => {
    const p = await c.newPage();
    p.setDefaultTimeout(6000);
    let x;
    p.on('pageerror', (e) => note(x, ['ERR ' + e.message]));
    p.on('console', (m) => m.type() === 'error' && note(x, ['ERR ' + m.text()]));
    p.on('requestfailed', (r) => note(x, ['FAILED ' + r.url().split('/').pop()]));
    while ((x = queue.shift())) {
      n++;
      await p.goto('about:blank');
      await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`);
      await p.waitForSelector('.ca-jewel[data-in]');
      const H = await p.evaluate(() => document.scrollingElement.scrollHeight);
      for (let y = 0; y < H; y += h * 0.8) {
        await p.evaluate((y) => scrollTo(0, y), y);
        await p.waitForTimeout(90);
      }
      for (const f of await p.$$('.ca-fold h3 button')) await f.evaluate((e) => e.click());
      await p.waitForTimeout(500);
      note(x, await p.evaluate(look));
      await p.evaluate(() => scrollTo(0, 0));
      if (await p.locator('.ca-first .ca-link').count()) {
        await p.locator('.ca-first .ca-link').click();
        await p.waitForTimeout(500);
        note(x + ' fit', await p.evaluate(look));
        await p.keyboard.press('Escape');
        await p.waitForTimeout(350);
      }
      await p.locator('.ca-jewel > button:not(.ca-jewel__real), .ca-slides li:first-child button').click();
      await p.waitForTimeout(450);
      note(x + ' photos', await p.evaluate(look));
      await p.keyboard.press('Escape');
      await p.waitForTimeout(350);
      await p.locator('.ca-first .ca-buy').click();
      await p.waitForTimeout(550);
      await p.locator('.ca-next li button').first().click();
      await p.waitForTimeout(500);
      note(x + ' bag', await p.evaluate(look));
    }
  }));
  await b.close();
  console.log(size, n, 'pages');
  for (const [l, xs] of said) console.log(`${xs.length}x ${l}   [${xs[0]}]`);
})();
