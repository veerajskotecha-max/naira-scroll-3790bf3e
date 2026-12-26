/* Is there air between the jewel and the lines under it (and the head over it)? node room.cjs */
const { chromium } = require('playwright');
const L = 'bold-dome-huggies petite-bow-studs prism-pear-drop-hoops monochrome-enamel-hoops bold-nocturne-drops heart-solitaire-huggies emerald-deco-hoops pearl-legacy-necklace two-tone-heart-snake-chain molten-panel-bracelet lilac-papillon-ring emerald-carre-bracelet kiss-knot-bangle'.split(' ');
(async () => {
  const b = await chromium.launch();
  await Promise.all([[320, 568], [360, 640], [390, 750], [390, 844]].map(async ([w, h]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); const p = await c.newPage(); const out = [];
    for (const x of L) {
      await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${process.env.PORT || 4814}/#${x}`); await p.waitForSelector('.ca-jewel[data-in]');
      out.push(await p.evaluate((x) => {
        const box = document.querySelector('.ca-jewel').getBoundingClientRect(); const img = document.querySelector('.ca-slides img'); const r = img.getBoundingClientRect();
        const W = 300; const H = Math.round((W * img.naturalHeight) / img.naturalWidth); const g = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data;
        /* only what is in the page's width counts, and only the jewel, not its shadow: opaque and seen */
        let top = 1e9, low = -1; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const sx = r.left + (i / W) * r.width; if (sx < 0 || sx > innerWidth) continue; if (d[(j * W + i) * 4 + 3] > 235) { top = Math.min(top, j); low = Math.max(low, j); } }
        const y = (j) => Math.round(r.top + (j / H) * r.height - box.top);
        return `${x.slice(0, 16).padEnd(16)} stage ${Math.round(box.height)}  jewel ${y(top)}..${y(low + 1)}  to the lines ${Math.round(box.height - 22 - y(low + 1))}  w ${(r.width / innerWidth).toFixed(2)}`;
      }, x));
    }
    console.log(`== ${w}x${h}\n` + out.join('\n')); await c.close();
  }));
  await b.close();
})();
