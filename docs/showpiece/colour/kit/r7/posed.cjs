/* node r7/posed.cjs <handle> <port>: how the jewel stands on the first screen, at five sizes */
const { chromium } = require("playwright");
const [handle, port = "4813"] = process.argv.slice(2);
const main = async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[390, 844], [390, 664], [360, 640], [412, 915], [768, 1024], [1280, 800]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: w < 800 });
    const p = await c.newPage();
    await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
    await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const j = document.querySelector(".cl-jewel:not([data-far]):not([data-set])"); return [j.style.transform, j.style.width]; });
    console.log(w, h, ...r);
    if (w === 390) await p.screenshot({ path: `r7/ck/posed-${h}.png` });
    await c.close();
  }
  await b.close();
};
main();
