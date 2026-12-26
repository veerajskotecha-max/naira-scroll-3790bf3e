/* node r7/poster.cjs <out.jpg> <w>x<h> <handle> [port] [times in ms, from the tap on the third piece] [scale]   the poster, ten times slower, one picture for each time; "tap" at the end: she is tapped once the page is back, and stands */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, size, handle, port = "4813", times = "300,600,900,1100,1300,1600,2600,3500,3750,4300", scale = "1.5"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
const SLOW = 10;
const OPEN = ".cl-slot:not([data-own]) .cl-slide[data-now]:not([data-on]) .cl-take";

const main = async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +scale, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  const bad = [];
  p.on("pageerror", (e) => bad.push(String(e)));
  p.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
  await p.waitForTimeout(2200);
  await p.evaluate(() => window.scrollTo({ top: innerHeight * 1.66, behavior: "instant" }));
  await p.waitForTimeout(2200);
  await (await p.$$(OPEN))[0].tap({ force: true });
  await p.waitForTimeout(2600);
  const cdp = await c.newCDPSession(p);
  await cdp.send("Animation.enable");
  await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 / SLOW });
  await (await p.$$(OPEN))[0].tap({ force: true });
  const from = Date.now();
  const files = [];
  const shot = async (n) => {
    const f = `${out}.${n}.png`;
    await p.screenshot({ path: f });
    files.push(f);
  };
  for (const t of times.split(",").filter((x) => +x)) {
    await p.waitForTimeout(Math.max(0, +t * SLOW - (Date.now() - from)));
    await shot(t);
  }
  await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 });
  if (times.includes("tap")) {
    await p.waitForTimeout(4200);
    if (await p.$(".cl[data-poster]")) bad.push("the poster did not leave by itself");
    const at = await p.evaluate(() => {
      /* The place on her that is farthest from every piece. */
      const r = document.querySelector(".cl-worn").getBoundingClientRect();
      const rings = [...document.querySelectorAll(".cl-worn__ring")].map((e) => e.getBoundingClientRect()).map((q) => [q.x + q.width / 2, q.y + q.height / 2]);
      let best = [0];
      for (let x = r.left + 20; x < r.right - 20; x += 12) for (let y = r.top + 16; y < r.bottom - 70; y += 12) {
        const d = Math.min(...rings.map(([a, b]) => Math.hypot(a - x, b - y)));
        if (d > best[0]) best = [d, x, y];
      }
      return best.slice(1);
    });
    await p.touchscreen.tap(...at);
    await p.waitForTimeout(4600);
    if (!(await p.$(".cl[data-poster]"))) bad.push("a tap on her did not bring it");
    await shot("tapped");
    await p.touchscreen.tap(W / 2, H - 40);
    await p.waitForTimeout(1500);
    if (await p.$(".cl[data-poster]")) bad.push("a second tap did not take it away");
    await shot("back");
  }
  await b.close();
  execFileSync("python3", ["r7/row.py", out, ...files], { stdio: "inherit" });
  console.log(bad.length ? bad.slice(0, 6) : "no errors");
};
main();
