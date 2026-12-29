// node ship/css.cjs <w>x<h> menu|<path trial> <path shop> : elements of .ca whose computed style differs between trial (4826) and shop
const { chromium } = require('playwright');
const { guard } = require('S/study/sp.cjs');
const PROPS = ['display','position','width','height','marginTop','marginRight','marginBottom','marginLeft','paddingTop','paddingRight','paddingBottom','paddingLeft','fontSize','lineHeight','fontWeight','letterSpacing','color','backgroundColor','borderTopWidth','borderBottomWidth','borderLeftWidth','borderTopColor','textAlign','textTransform','textDecorationLine','verticalAlign','opacity','transform','top','left','right','bottom','objectFit','gap','flexGrow','alignItems','justifyContent','overflowX','whiteSpace','cursor','boxSizing','zIndex','fill','stroke','strokeWidth','maxWidth','minHeight','outlineStyle','boxShadow','borderRadius','listStyleType','alignContent'];
(async () => {
  const [size, mode, ...paths] = process.argv.slice(2);
  const [w, h] = size.split('x').map(Number);
  const b = await chromium.launch();
  const take = async (port, path) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900, reducedMotion: 'reduce' });
    await c.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    const page = await c.newPage(); const errors = []; await guard(page, errors);
    await page.goto(`http://127.0.0.1:${port}${path}`, { waitUntil: 'domcontentloaded' }); await page.waitForSelector('h1'); await page.waitForTimeout(1200);
    if (mode === 'menu') { await page.getByRole('button', { name: 'Menu', exact: true }).click(); await page.waitForTimeout(700); }
    if (mode === 'sift') { await page.getByRole('button', { name: /^Filter & sort/ }).click(); await page.waitForTimeout(700); }
    if (mode === 'bag') { await page.locator('.ca-put:visible', { hasText: 'Add to bag' }).first().click(); await page.waitForTimeout(1200); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300); await page.locator('.ca-head__bag, .ca-head [aria-label*="bag" i]').first().click(); await page.waitForTimeout(900); }
    const all = await page.evaluate(([PROPS, mode]) => {
      const roots = mode === 'menu' ? ['.ca-menu'] : mode === 'sift' ? ['.ca-sift'] : mode === 'bag' ? ['.ca-bag'] : ['.ca-head', '.ca main'];
      const out = {};
      for (const r of roots) { const root = document.querySelector(r); if (!root) { out[r] = 'missing'; continue; }
        const seen = {};
        for (const e of [root, ...root.querySelectorAll('*')]) {
          if (e.closest('.ca-tiles') && ![...e.closest('.ca-tiles').children].slice(0, 2).some((t) => t.contains(e))) continue;
          const chain = []; for (let x = e; x && x !== root.parentElement; x = x.parentElement) chain.unshift((x.tagName === 'A' || x.tagName === 'BUTTON' ? 'btn' : x.tagName.toLowerCase()) + (x.getAttribute('class') ? '.' + x.getAttribute('class').split(' ').join('.') : ''));
          const k0 = chain.join('>'); seen[k0] = (seen[k0] ?? -1) + 1;
          const s = getComputedStyle(e); out[k0 + '#' + seen[k0]] = Object.fromEntries(PROPS.map((p) => [p, s[p]]));
        } }
      return out;
    }, [PROPS, mode]);
    await c.close(); return all;
  };
  const [t, s] = await Promise.all([take(4826, paths[0] || '/'), take(4841, paths[1] || '/jewellery')]);
  const close = (x, y) => { const a = parseFloat(x), c = parseFloat(y); return Number.isFinite(a) && Number.isFinite(c) && Math.abs(a - c) < 1.6; };
  let n = 0; const by = {};
  for (const k of Object.keys(t)) { if (!s[k]) { (by['only in the trial'] ??= []).push(k.split('>').slice(-2).join('>')); continue; }
    for (const p of PROPS) if (t[k][p] !== s[k][p] && !close(t[k][p], s[k][p]) && !(p === 'borderTopColor' && t[k].borderTopWidth === '0px') && !(p === 'verticalAlign' && !/inline/.test(t[k].display))) { n += 1; (by[`${p}: ${t[k][p]} -> ${s[k][p]}`] ??= []).push(k.split('>').slice(-2).join('>')); } }
  for (const k of Object.keys(s)) if (!t[k]) (by['only in the shop'] ??= []).push(k.split('>').slice(-2).join('>'));
  for (const [k, v] of Object.entries(by).sort((a, b) => b[1].length - a[1].length).slice(0, Number(process.env.MAX || 45))) console.log(String(v.length).padStart(4), k.slice(0, 90), '|', [...new Set(v)].slice(0, 3).join('  ;  ').slice(0, 150));
  console.log(Object.keys(t).length, 'elements in the trial,', n, 'differences');
  await b.close();
})();
