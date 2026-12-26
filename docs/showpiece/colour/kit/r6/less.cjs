const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  await p.goto("http://127.0.0.1:4813/#navy-baguette-bracelet"); await p.waitForTimeout(1200);
  await p.evaluate(() => scrollTo(0, document.querySelector(".cl-scene").offsetTop + document.querySelector(".cl-scene").offsetHeight - innerHeight * 1.06));
  await p.waitForTimeout(1200);
  const take = async () => { const r = await (await p.$$(".cl-slide[data-now]:not([data-on]) .cl-take"))[0].boundingBox(); await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(1500); };
  await take(); await take(); await p.waitForTimeout(1200);
  console.log(await p.evaluate(() => {
    const l = document.querySelector(".cl-tri .cl-less"); const fs = parseFloat(getComputedStyle(l).fontSize);
    const inner = l.querySelector("[aria-hidden]");
    return JSON.stringify({ fs, wide: getComputedStyle(l).getPropertyValue("--wide"), all: inner.getBoundingClientRect().width / fs, parts: [...inner.children].map((e) => [e.className?.baseVal ?? e.className, e.textContent.slice(0, 4), +(e.getBoundingClientRect().width / fs).toFixed(3), getComputedStyle(e).marginLeft]), left: inner.getBoundingClientRect().left, right: inner.getBoundingClientRect().right, ls: getComputedStyle(l).letterSpacing, sy: scrollY, max: document.querySelector(".cl-scene").offsetHeight });
  }));
  await b.close();
})();
