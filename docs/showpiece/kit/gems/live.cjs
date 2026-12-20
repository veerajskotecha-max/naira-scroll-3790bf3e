// Real-time frames (no seeking): trigger, then screenshot as fast as possible.
const { chromium } = require('playwright');
const path = require('path');
const { execFileSync } = require('child_process');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 300 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto('file://' + path.resolve(__dirname, 'family.html') + '?on=none');
  await page.evaluate(() => {
    document.body.innerHTML = '<div id="stage" style="display:flex;gap:26px;padding:22px 20px;align-items:center"></div>';
    const T = { green:['#1F7A4D','stone'], gold:['#C99A4C','metal'], pearl:['#EADFCF','pearl'], red:['#9B1B30','stone'], clear:['#eef3f6','stone'] };
    const s = document.getElementById('stage');
    for (const k of ['green','red','clear','gold','pearl']) s.insertAdjacentHTML('beforeend', `<span class="gm" data-kind="${T[k][1]}" style="--g:${T[k][0]}"><i></i></span>`);
    s.insertAdjacentHTML('beforeend', '<span class="gm" data-kind="all"><i></i></span>');
  });
  await page.waitForTimeout(200);
  const runs = Number(process.argv[2] || 3);
  const files = [];
  for (let r = 0; r < runs; r++) {
    await page.evaluate(() => document.querySelectorAll('.gm').forEach((g) => g.removeAttribute('data-on')));
    await page.waitForTimeout(400);
    await page.evaluate(() => { window.__t0 = performance.now(); document.querySelectorAll('.gm').forEach((g) => g.setAttribute('data-on', '')); });
    // stagger the first shot differently each run so the runs interleave in time
    await page.waitForTimeout(r * 35);
    for (let k = 0; k < 24; k++) {
      const f = path.join(__dirname, `lv-${r}-${k}.png`);
      const buf = await page.screenshot({ path: f, clip: { x: 0, y: 0, width: 300, height: 64 } });
      const t = await page.evaluate(() => Math.round(performance.now() - window.__t0));
      files.push([t, f]);
    }
  }
  await b.close();
  files.sort((a, b2) => a[0] - b2[0]);
  console.log(files.map((f) => f[0]).join(' '));
  const pick = files.filter((_, i) => i % Math.ceil(files.length / 14) === 0);
  const args = [];
  pick.forEach((f) => args.push('-i', f[1]));
  args.push('-filter_complex', `vstack=inputs=${pick.length}`, '-y', path.join(__dirname, 'live.png'));
  execFileSync('ffmpeg', ['-loglevel', 'error', ...args]);
  console.log('picked', pick.map((f) => f[0]).join(' '));
})();
