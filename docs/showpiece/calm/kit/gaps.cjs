/* The white between one part of the page and the next: from the lowest thing seen in one to the highest seen in the next. node gaps.cjs <w>x<h> <handles…> */
const { chromium } = require('playwright');
(async () => {
  const [size, ...hs] = process.argv.slice(2); const [w, h] = size.split('x').map(Number);
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  for (const hd of hs) {
    await p.goto(`http://127.0.0.1:${process.env.PORT || 4818}/#${hd}`); await p.waitForSelector('.ca-jewel[data-in]'); await p.waitForTimeout(500);
    console.log(size, hd, await p.evaluate(() => {
      const parts = ['.ca-first', '.ca-her', '.ca-real', '.ca-wear', '.ca-stays', '.ca-know', '.ca-boxed', '.ca-said', '.ca-more', '.ca-foot'].map((s) => [s.slice(4), document.querySelector(s)]).filter(([, e]) => e);
      const seen = (root) => { let top = Infinity, low = -Infinity; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n = w.currentNode;
        for (n = w.nextNode(); n; n = w.nextNode()) {
          let rs = [];
          if (n.nodeType === 3) { if (!n.data.trim() || n.parentElement.closest('.ca-sr')) continue; const r = document.createRange(); r.selectNodeContents(n); rs = [...r.getClientRects()]; }
          else if (/^(IMG|svg|INPUT)$/i.test(n.tagName)) rs = [n.getBoundingClientRect()];
          else { const s = getComputedStyle(n); const r = n.getBoundingClientRect(); if (parseFloat(s.borderBottomWidth) && r.width > 100) rs.push({ top: r.bottom - 1, bottom: r.bottom, width: r.width }); if (parseFloat(s.borderTopWidth) && r.width > 100) rs.push({ top: r.top, bottom: r.top + 1, width: r.width }); if (s.backgroundColor === 'rgb(26, 22, 20)') rs.push(r); }
          const cl = n.nodeType === 3 ? n.parentElement : n; const cut = cl.closest('.ca-open'); const cr = cut && cut.getBoundingClientRect(); if (cr && cr.height < 2) continue;
          for (const r of rs) if (r.width > 1) { top = Math.min(top, r.top); low = Math.max(low, r.bottom); }
        }
        const s = getComputedStyle(root); if (parseFloat(s.borderTopWidth)) top = Math.min(top, root.getBoundingClientRect().top); return [top + scrollY, low + scrollY]; };
      const at = parts.map(([n, e]) => [n, ...seen(e)]); return at.slice(1).map(([n, top], i) => `${at[i][0]}>${n} ${Math.round(top - at[i][2])}`).join('  ');
    }));
  }
  await b.close();
})();
