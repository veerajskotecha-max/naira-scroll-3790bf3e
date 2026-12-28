/* node q/albumpdf.cjs <folder with book.html> <pdf>
   The book as PDF, and each page as a picture for my own look. Says what is cut, missing or too high. */
const { chromium } = require('playwright');
const path = require('path');
const [D, pdf] = process.argv.slice(2);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 720, height: 1486 } });
  await p.goto('file://' + path.resolve(D) + '/book.html');
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => 0)));
  });
  const found = await p.evaluate(() => ({
    pictures: document.images.length,
    broken: [...document.images].filter((i) => !i.naturalWidth).length,
    tooHigh: [...document.querySelectorAll('section')].map((s, i) => [i + 1, s.scrollHeight - s.clientHeight]).filter((x) => x[1] > 1),
    cutWords: [...document.querySelectorAll('.c p')].filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent.slice(0, 90)),
    font: document.fonts.check('500 19px Jost'),
  }));
  console.log(JSON.stringify(found));
  await p.pdf({ path: pdf, width: '720px', height: '1486px', printBackground: true, preferCSSPageSize: true });
  const s = await p.$$('section');
  for (let i = 0; i < s.length; i++) {
    await s[i].screenshot({ path: `${D}/pg-${String(i + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 });
  }
  console.log(s.length, 'pages');
  await b.close();
})();
