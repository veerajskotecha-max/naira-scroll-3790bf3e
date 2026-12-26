/* node r7/hint.cjs <out.jpg> <w>x<h> <handle> [port] [times in ms after the light starts] [scale] [columns]  —  the light's first way over a piece, slowed ten times once it starts. env CROP=y0:y1 */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, size, handle, port = "4813", times = "150,400,650,900,1150,1400,1650,2100", scale = "1", columns = "4"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
const SLOW = 10;
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +scale, hasTouch: true, isMobile: true });
  await c.addInitScript((SLOW) => {
    const r = window.requestAnimationFrame.bind(window);
    let [last, now] = [0, 0];
    window.__slow = 1;
    const seen = () => {
      if (window.__from === undefined && document.querySelector(".cl-coat[data-next]")) [window.__from, window.__slow] = [now, SLOW];
    };
    window.performance.now = () => now;
    window.requestAnimationFrame = (f) =>
      r((t) => {
        if (t !== last) {
          now += last ? Math.min((t - last) / window.__slow, window.__slow > 1 ? 40 : 16.7) : 0;
          last = t;
          window.__now = now;
          seen();
        }
        f(now);
      });
  }, SLOW);
  const p = await c.newPage();
  const bad = [];
  p.on("pageerror", (e) => bad.push(String(e)));
  p.on("console", (m) => m.type() === "error" && !/net::ERR|Failed to load/.test(m.text()) && bad.push(m.text().slice(0, 300)));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
  await p.waitForFunction(() => window.__from !== undefined, null, { timeout: 40000, polling: 30 }).catch(() => bad.push("the light never showed another colour"));
  const shots = [];
  for (const t of times.split(",").map(Number)) {
    await p.waitForFunction((t) => window.__now - window.__from >= t, t, { timeout: 60000, polling: 20 });
    const f = `${out}.${t}.png`;
    await p.screenshot({ path: f, ...(process.env.CROP ? { clip: ((q) => ({ x: 0, y: q[0] * H, width: W, height: (q[1] - q[0]) * H }))(process.env.CROP.split(":").map(Number)) } : {}) });
    console.log(t, await p.evaluate(() => JSON.stringify({ now: Math.round(window.__now - window.__from), next: !!document.querySelector(".cl-coat[data-next]"), clip: document.querySelector(".cl-coat[data-next]")?.style.clipPath.slice(0, 40), word: document.querySelector(".cl-word").textContent, name: document.querySelector("h1").textContent, h: location.hash })));
    shots.push(f);
  }
  await b.close();
  execFileSync("python3", ["r7/grid.py", out, columns, ...shots], { stdio: "inherit" });
  shots.forEach((f) => require("fs").unlinkSync(f));
  console.log(bad.length ? bad.join("\n") : "no errors");
})();
