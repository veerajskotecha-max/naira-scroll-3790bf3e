// Is every chosen chip on the product page readable in look c? (read only)
const { chromium } = require('playwright');
const { guard } = require('./sp.cjs');
const base = 'http://127.0.0.1:8098';
const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
(async () => {
  const b = await chromium.launch();
  const urls = ['/jewellery/baguette-eternity-band', '/jewellery/baguette-eternity-band?colour=emerald', '/jewellery/baguette-eternity-band?colour=ruby', '/jewellery/baguette-huggies?colour=crystal', '/jewellery/mesh-band-ring', '/jewellery/baguette-tennis-bracelet', '/jewellery/cushion-halo-ring', '/jewellery/heartbead-bracelet'];
  let worst = 99;
  for (const look of ['c', 'now']) {
    for (const u of urls) {
      const errors = [];
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await guard(page, errors);
      await page.goto(base + u + (u.includes('?') ? '&' : '?') + 'look=' + look, { waitUntil: 'networkidle', timeout: 90000 });
      await page.waitForTimeout(1600);
      const rows = await page.evaluate(() => {
        const out = [];
        const tone = document.querySelector('[data-tone]')?.getAttribute('data-tone') || null;
        for (const chip of document.querySelectorAll('.nc-chip[aria-checked="true"]')) {
          const cs = getComputedStyle(chip);
          const note = chip.querySelector('.nc-chip__note');
          out.push({ tone, text: chip.textContent.trim().slice(0, 24), color: cs.color, bg: cs.backgroundColor, border: cs.borderTopColor, note: note ? getComputedStyle(note).color : null, noteOpacity: note ? getComputedStyle(note).opacity : null });
        }
        return out;
      });
      for (const r of rows) {
        const t = ratio(rgb(r.color), rgb(r.bg));
        const n = r.note ? ratio(rgb(r.note), rgb(r.bg)) : null;
        const e = ratio(rgb(r.border), [251, 243, 236]);
        if (look === 'c') worst = Math.min(worst, t, n || 99);
        console.log(look, u.replace('/jewellery/', ''), '|', r.tone, '|', r.text, '| text', t.toFixed(2), '| note', n ? n.toFixed(2) + ' @' + r.noteOpacity : '-', '| edge vs ivory', e.toFixed(2));
      }
      if (errors.length) console.log('  errors', JSON.stringify(errors));
      await ctx.close();
    }
  }
  console.log('worst text contrast on a chosen chip in look c:', worst.toFixed(2));
  await b.close();
})();
