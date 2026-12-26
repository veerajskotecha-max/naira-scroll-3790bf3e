/* node r8/stripe.cjs <out.jpg> <handle> <screens>   which layer draws what, at one point of the film: as it is, without the canvas, the canvas alone, without the strips, without the last word */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, handle, at] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await c.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); let last = 0, now = 0; window.requestAnimationFrame = (f) => r((t) => { if (t !== last) { now += Math.min(16.7, last ? t - last : 16.7); last = t; } f(now); }); });
  const p = await c.newPage();
  await p.goto(`http://127.0.0.1:4813/#${handle}`, { waitUntil: "load" });
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(2600);
  for (let i = 1; i <= 8; i++) {
    await p.evaluate((s) => window.scrollTo(0, s * innerHeight), (at * i) / 8);
    await p.waitForTimeout(400);
  }
  await p.waitForTimeout(1500);
  const shots = [];
  const shot = async (name, css) => {
    const tag = css ? await p.addStyleTag({ content: css }) : null;
    await p.waitForTimeout(200);
    const f = `${out}-${name}.png`;
    await p.screenshot({ path: f });
    shots.push(f);
    if (tag) await tag.evaluate((n) => n.remove());
  };
  await shot("a");
  await shot("b", ".cl-gem{display:none!important}");
  await shot("c", ".cl-her,.cl-sheets,.cl-end,.cl-tri,.cl-note{display:none!important}");
  await shot("d", ".cl-tri{display:none!important}");
  await shot("e", ".cl-end{display:none!important}");
  await shot("f", ".cl-head{display:none!important}");
  console.log(await p.evaluate(() => [...document.querySelectorAll(".cl-stage *")].filter((e) => getComputedStyle(e).visibility === "visible").map((e) => { const r = e.getBoundingClientRect(); return `${e.tagName}.${e.className?.baseVal ?? e.className} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`; }).filter((t) => !/PATH|SPAN\. /.test(t)).slice(0, 60).join("\n")));
  await b.close();
  execFileSync("python3", ["r7/row.py", out, ...shots], { env: { ...process.env, PYTHONPATH: "py" } });
})();
