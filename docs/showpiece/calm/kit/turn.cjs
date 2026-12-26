/* What the page says while the stones turn.  node r9/turn.cjs <w>x<h> */
const { chromium } = require('playwright');
const [size = '390x844'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
let bad = 0;
const ok = (name, is, more = '') => { if (!is) bad++; console.log(is ? 'ok  ' : 'BAD ', name, more); };
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await c.newPage(); const cdp = await c.newCDPSession(p);
  p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); });
  const say = () => p.evaluate(() => {
    const imgs = [...document.querySelectorAll('.ca-jewel img:not([src*="shade"])')];
    return { h1: document.querySelector('h1').textContent.replace(/\u200c/g, ''), price: document.querySelector('.ca-first .ca-price').textContent, lifted: [...document.querySelectorAll('.ca-stones button')].findIndex((e) => e.dataset.now !== undefined), imgs: imgs.map((i) => i.src.split('/').pop()), hash: location.hash.slice(1), buy: document.querySelector('.ca-first .ca-buy').textContent };
  });
  const T = (type, X, Y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: X, y: Y }] });
  const open = async (x) => { await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${process.env.PORT || 4816}/#${x}`); await p.waitForSelector('.ca-jewel[data-in]'); await p.waitForTimeout(500); };
  const y = h * .36;
  /* 1: drawn on, stone by stone, then back again */
  await open('navy-baguette-bracelet');
  const first = await say(); console.log(first);
  let X = w * .9; await T('touchStart', X, y); const seen = [];
  for (let i = 0; i < 30; i++) { X -= w * .027; await T('touchMove', X, y); await p.waitForTimeout(60); const s = await say(); seen.push(s.h1.split(' ')[0]); }
  console.log('on  ', seen.join(' '));
  const mid = await say(); ok('name goes over to the next colour while the thumb is down', mid.h1 !== first.h1 && mid.lifted !== first.lifted, mid.h1);
  ok('only one change of name on the way', seen.filter((s, i) => i && s !== seen[i - 1]).length === 1);
  const back = []; for (let i = 0; i < 30; i++) { X += w * .027; await T('touchMove', X, y); await p.waitForTimeout(60); back.push((await say()).h1.split(' ')[0]); }
  console.log('back', back.join(' '));
  await T('touchEnd', X, y); await p.waitForTimeout(700);
  const again = await say(); ok('drawn back: as it was', again.h1 === first.h1 && again.lifted === first.lifted && again.imgs.length === 1 && again.hash === first.hash, JSON.stringify(again));
  /* 2: a flick, and another one while the first still runs */
  const flick = async () => { let x = w * .8; await T('touchStart', x, y); for (let i = 0; i < 5; i++) { x -= w * .05; await T('touchMove', x, y); await p.waitForTimeout(12); } await T('touchEnd', x, y); };
  await flick(); await p.waitForTimeout(90); const run = await say(); console.log('running', run.h1, run.imgs.length);
  await flick(); await p.waitForTimeout(60); await flick(); await p.waitForTimeout(1600);
  const end = await say(); console.log(end);
  const names = { navy: 'Navy', rouge: 'Rouge', pink: 'Pink', amethyst: 'Amethyst', noir: 'Noir', crystal: 'Crystal' };
  const key = end.imgs[0].split('-')[0];
  ok('three quick flicks: photo, name, lifted stone and address agree', end.imgs.length === 1 && end.h1.startsWith(names[key] ?? 'Crystal') && end.hash.startsWith(key === 'silver' ? 'crystal-baguette-bracelet-silver' : key), `${key} | ${end.h1} | ${end.hash} | ${end.lifted}`);
  /* 3: each stone tapped: name, price and tone at once */
  const n = await p.locator('.ca-stones button').count(); const all = [];
  for (let i = 0; i < n; i++) { await p.locator('.ca-stones button').nth(i).tap(); await p.waitForTimeout(40); const s = await say(); all.push(`${s.h1.split(' ')[0]}${s.h1.includes('silver') ? ' (silver)' : ''} ${s.price} ${s.lifted === i ? '' : 'NOT LIFTED'}`); if (s.lifted !== i) bad++; await p.waitForTimeout(140); }
  await p.waitForTimeout(1500); console.log(all.join(' | ')); const last = await say(); ok('tapped one after the other: the last one stays', last.lifted === n - 1 && last.imgs.length === 1, JSON.stringify(last));
  /* 4: bought while they still turn: the bag has the colour that the button's page spoke of */
  await open('rouge-baguette-bracelet');
  await p.locator('.ca-stones button').nth(4).tap(); await p.waitForTimeout(60); const at = await say(); await p.locator('.ca-first .ca-buy').tap(); await p.waitForTimeout(1200);
  const row = await p.locator('.ca-bag__rows > li').first().innerText(); ok('bought on the way: the colour that is named', row.startsWith(at.h1.split(' ')[0]), `${at.h1} -> ${row.split('\n')[0]}`);
  await p.locator('.ca-bag .ca-x').tap(); await p.waitForTimeout(500); const after = await say(); ok('and the page has it in the bag', /View your bag/.test(after.buy) && after.h1 === at.h1, after.buy);
  /* 5: the bar at the foot */
  await p.locator('.ca-stones button').nth(await p.locator('.ca-stones button').count() - 1).tap(); await p.waitForTimeout(1500); await p.evaluate(() => scrollTo(0, innerHeight * 1.6)); await p.waitForTimeout(600);
  const d = await p.evaluate(() => { const e = document.querySelector('.ca-dock b'); return { text: e.textContent, cut: e.scrollWidth > e.clientWidth, price: document.querySelector('.ca-dock .ca-price').innerText }; }); ok('name in the bar whole', !d.cut, JSON.stringify(d));
  await b.close(); console.log(bad ? `${bad} WRONG` : 'all good');
})();
