/* node seam2.cjs <dpr>   the same edges with one thing changed at a time */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const TRY = { asitis: "", magenta: ".cl-bag,.cl-bag__scroll{background:#f0f!important}", libg: ".cl-block{background:var(--field)}", noshadow: ".cl-block{box-shadow:none!important}", over: ".cl-block+.cl-block{margin-top:-1px}.cl-block{box-shadow:none!important}", ground: ".cl-block__ground{bottom:-1px!important}", round: ".cl-blocks{--high:126px!important}" };
(async () => {
  const d = +process.argv[2] || 1.5;
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: d, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  await p.goto(`http://127.0.0.1:4811/#navy-baguette-bracelet`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(1200);
  await p.evaluate(() => window.scrollTo(0, 1.66 * innerHeight));
  await p.waitForTimeout(1200);
  const s = await p.evaluate(() => [...document.querySelectorAll(".cl-slot:not([data-own])")].map((x) => { const r = x.getBoundingClientRect(); return [r.x + r.width * 0.4, r.y + r.height * 0.35]; }));
  for (const q of s) { await p.touchscreen.tap(...q); await p.waitForTimeout(1100); }
  await p.tap(".cl-buy");
  await p.waitForTimeout(2200);
  for (const [k, css] of Object.entries(TRY)) {
    await p.evaluate((v) => { let e = document.getElementById("try"); if (!e) { e = document.createElement("style"); e.id = "try"; document.head.append(e); } e.textContent = v; }, css);
    await p.waitForTimeout(250);
    await p.screenshot({ path: "out/seam-x.png" });
    const e = await p.evaluate(() => [...document.querySelectorAll(".cl-block")].slice(1).map((e) => e.getBoundingClientRect().top));
    console.log(k.padEnd(9), execFileSync("python3", ["-c", "import sys\nfrom PIL import Image\na=Image.open('out/seam-x.png').convert('RGB'); d=float(sys.argv[1])\nfor t in sys.argv[2:]:\n  y=float(t)*d; r=int(y); print(round(y,2),[a.getpixel((int(6*d),q)) for q in range(r-1,r+3)],end='  ')", String(d), ...e.map(String)]).toString());
  }
  await b.close();
})();
