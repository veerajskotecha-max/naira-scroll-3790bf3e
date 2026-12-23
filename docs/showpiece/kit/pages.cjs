// Every kind of page, in today's shop (8101) and in the new build (8102), at one width. Guarded by sp.cjs: nothing is written anywhere.
//   node pages.cjs <phone|desk> <out> [route ...]
// Writes <out>/<slug>-<now|new>-top.jpg (first screen) and -all.jpg (whole page, after scrolling through it), and prints what is off.
const { chromium } = require('playwright'); const fs = require('fs'); const { guard } = require('./sp.cjs');
const ALL = ['/', '/jewellery', '/jewellery/collections/rings', '/jewellery/prism-riviere-bracelet', '/gifting', '/the-golden-hour', '/baguette-bracelet', '/bold-nocturne-set', '/square-bracelet', '/journal', '/customize', '/contact', '/privacy', '/terms', '/exchange-return-policy', '/faqs', '/track-order', '/innercircle', '/auth', '/account', '/concepts', '/ring-lab', '/shop', '/no-such-page'];
const [kind = 'phone', out = 'pages', ...only] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const size = kind === 'phone' ? { width: 390, height: 844 } : { width: 1366, height: 860 };
const slug = (r) => (r === '/' ? 'home' : r.replace(/^\//, '').replace(/[\/?=&]/g, '_'));
const jobs = (only.length ? only : ALL).flatMap((r) => [['now', 8101, r], ['new', 8102, r]]);
(async () => {
  const b = await chromium.launch(); const facts = {};
  const work = async () => {
    for (let job; (job = jobs.shift()); ) {
      const [side, port, route] = job; const errors = [];
      const ctx = await b.newContext({ viewport: size, deviceScaleFactor: 1, isMobile: kind === 'phone', hasTouch: kind === 'phone' });
      const page = await ctx.newPage(); await guard(page, errors);
      page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|ERR_BLOCKED|net::|Failed to load resource/.test(m.text())) errors.push('console: ' + m.text().slice(0, 160)); });
      try {
        await page.goto(`http://127.0.0.1:${port}${route}`, { waitUntil: 'load', timeout: 40000 });
        await page.waitForTimeout(2600);
        await page.screenshot({ path: `${out}/${slug(route)}-${side}-top.jpg`, type: 'jpeg', quality: 78 });
        const top = await page.evaluate(() => {
          const d = document.documentElement; const seen = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > 0.05; };
          const head = document.querySelector('header'); let bar = head; while (bar && !/fixed|sticky/.test(getComputedStyle(bar).position) && bar.parentElement) bar = bar.parentElement;
          const foot = bar && bar !== d && bar !== document.body ? bar.getBoundingClientRect().bottom : null;
          // Words of the page itself that sit under the fixed header before any scrolling.
          const under = foot ? [...document.querySelectorAll('main *, #root *')].filter((e) => !bar.contains(e) && !e.closest('header, [role=dialog], [aria-hidden=true], nav[aria-label="Main"]') && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && seen(e)).filter((e) => { const r = e.getBoundingClientRect(); return r.top < foot - 3 && r.bottom > 0 && !e.closest('[data-strip], .nf-announce'); }).slice(0, 4).map((e) => e.textContent.trim().slice(0, 40)) : [];
          const h1 = document.querySelector('h1'); const r = h1 && h1.getBoundingClientRect();
          return { url: location.pathname, look: d.dataset.look || '-', header: foot && Math.round(foot), h1: h1 && `${h1.textContent.trim().slice(0, 34)} @${Math.round(r.top)} ${getComputedStyle(h1).fontSize} ${getComputedStyle(h1).fontFamily.split(',')[0]}`, under, wide: d.scrollWidth > innerWidth ? d.scrollWidth : 0, tall: d.scrollHeight };
        });
        await page.evaluate(async () => { for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 16000); y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 70)); } });
        await page.waitForTimeout(500);
        const end = await page.evaluate(() => { const d = document.documentElement; const blank = [...document.querySelectorAll('.sp-card')].filter((c) => !c.hasAttribute('data-seen')).length; window.scrollTo(0, 0); return { wideEnd: d.scrollWidth > innerWidth ? d.scrollWidth : 0, cards: document.querySelectorAll('.sp-card').length, blank, broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.currentSrc && !/facebook|clarity/.test(i.currentSrc)).map((i) => i.currentSrc.split('/').pop().slice(0, 40)).slice(0, 5) }; });
        await page.waitForTimeout(250);
        await page.screenshot({ path: `${out}/${slug(route)}-${side}-all.jpg`, type: 'jpeg', quality: 62, fullPage: true });
        (facts[route] ??= {})[side] = { ...top, ...end, errors };
      } catch (e) { (facts[route] ??= {})[side] = { failed: String(e).slice(0, 160), errors }; }
      await ctx.close();
    }
  };
  await Promise.all([work(), work(), work(), work()]);
  await b.close(); fs.writeFileSync(`${out}/facts.json`, JSON.stringify(facts, null, 1));
  for (const [route, f] of Object.entries(facts)) { const { now = {}, new: neu = {} } = f; const flag = []; if (neu.failed || now.failed) flag.push('FAILED ' + (neu.failed || now.failed)); if (neu.errors?.length) flag.push('errors ' + JSON.stringify(neu.errors.slice(0, 2))); if (neu.wide || neu.wideEnd) flag.push(`WIDE ${neu.wide || neu.wideEnd}`); if (neu.under?.length) flag.push('UNDER HEADER ' + JSON.stringify(neu.under)); if (neu.blank) flag.push(`BLANK CARDS ${neu.blank}`); if (neu.broken?.length) flag.push('BROKEN ' + neu.broken); console.log(`${route}\n   now  hdr ${now.header} tall ${now.tall} cards ${now.cards} | ${now.h1}${now.under?.length ? ' | under ' + JSON.stringify(now.under) : ''}${now.errors?.length ? ' | errors ' + now.errors.length : ''}\n   new  hdr ${neu.header} tall ${neu.tall} cards ${neu.cards} | ${neu.h1} | ${flag.join(' ; ') || 'ok'}`); }
})();
