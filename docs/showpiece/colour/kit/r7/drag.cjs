/* node r7/drag.cjs <out.jpg> <w>x<h> <handle> <port> <x0:y0:x1:y1 in shares of the screen> <ms on the way> <times of the pictures in ms> [scale] [columns]
   A thumb drawn along the bracelet, everything ten times slower, one picture for each time. The thumb is drawn in as a ring.
   env THEN="x0:y0:x1:y1:ms:start,…" more strokes after it; HOLD=ms it rests before it lets go; NOGL=1 without the light; CROP=y0:y1 only that part of the screen */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, size, handle, port = "4813", way = ".8:.45:.15:.45", ms = "420", times = "60,140,220,300,380,460,560,700,900,1400", scale = "1", columns = "5"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
const SLOW = 10;
const strokes = [{ way: way.split(":").map(Number), ms: +ms, start: 0 }, ...(process.env.THEN ? process.env.THEN.split(",").map((s) => { const n = s.split(":").map(Number); return { way: n.slice(0, 4), ms: n[4], start: n[5] }; }) : [])];
const hold = +(process.env.HOLD || 0);

const slowly = (SLOW) => {
  const r = window.requestAnimationFrame.bind(window);
  let [last, now] = [0, 0];
  window.__slow = 1;
  window.requestAnimationFrame = (f) =>
    r((t) => {
      if (t !== last) {
        now += last ? Math.min((t - last) / window.__slow, window.__slow > 1 ? 48 : 16.7) : 0;
        last = t;
      }
      f(now);
    });
};
const main = async () => {
  const b = await chromium.launch({ args: process.env.NOGL ? ["--disable-gpu", "--disable-webgl", "--disable-3d-apis"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +scale, hasTouch: true, isMobile: true });
  await c.addInitScript(slowly, SLOW);
  const p = await c.newPage();
  const bad = [];
  p.on("pageerror", (e) => bad.push(String(e)));
  p.on("console", (m) => m.type() === "error" && !/net::ERR|Failed to load/.test(m.text()) && bad.push(m.text().slice(0, 300)));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
  await p.waitForSelector(".cl-stage[data-awake]", { timeout: 9000 });
  await p.waitForTimeout(7000);
  const cdp = await c.newCDPSession(p);
  await cdp.send("Animation.enable");
  await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 / SLOW });
  await p.evaluate((s) => {
    window.__slow = s;
    const ring = Object.assign(document.createElement("div"), { id: "ring" });
    ring.style.cssText = "position:fixed;z-index:999;width:44px;height:44px;margin:-22px;border-radius:50%;border:2px solid #fff;background:#fff3;pointer-events:none;display:none";
    document.body.append(ring);
  }, SLOW);
  const from = Date.now();
  const at = () => (Date.now() - from) / SLOW;
  const until = async (t) => { while (at() < t) await new Promise((r) => setTimeout(r, Math.max(1, Math.min(20, (t - at()) * SLOW)))); };
  const shots = [];
  const thumb = async () => {
    for (const { way: [x0, y0, x1, y1], ms, start } of strokes) {
      await until(start);
      const pt = (k) => [{ x: (x0 + (x1 - x0) * k) * W, y: (y0 + (y1 - y0) * k) * H }];
      const send = async (type, k) => {
        await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: k === null ? [] : pt(k) });
        await p.evaluate((q) => { const r = document.querySelector("#ring"); r.style.display = q ? "block" : "none"; if (q) [r.style.left, r.style.top] = [`${q.x}px`, `${q.y}px`]; }, k === null ? null : pt(k)[0]);
      };
      await send("touchStart", 0);
      const N = Math.max(4, Math.round(ms / 16));
      for (let i = 1; i <= N; i++) {
        await until(start + (ms * i) / N);
        await send("touchMove", i / N);
      }
      await until(start + ms + hold);
      await send("touchEnd", null);
    }
  };
  const look = async () => {
    for (const t of times.split(",").map(Number)) {
      await until(t);
      const f = `${out}.${t}.png`;
      await p.screenshot({ path: f, ...(process.env.CROP ? { clip: ((q) => ({ x: 0, y: q[0] * H, width: W, height: (q[1] - q[0]) * H }))(process.env.CROP.split(":").map(Number)) } : {}) });
      const said = await p.evaluate(() => ({ word: [...document.querySelectorAll(".cl-sheet:last-child .cl-word")].map((w) => w.textContent + (w.hasAttribute("data-next") ? "+" : "")).join(" "), over: !!document.querySelector(".cl-sheet[data-over]"), room: document.querySelector(".cl-room[data-next]")?.style.opacity, name: document.querySelector("h1").textContent, sheets: document.querySelectorAll(".cl-sheet").length }));
      console.log(t, `(${at().toFixed(0)})`, JSON.stringify(said));
      shots.push(f);
    }
  };
  await Promise.all([thumb(), look()]);
  await b.close();
  execFileSync("python3", ["r7/grid.py", out, columns, ...shots], { stdio: "inherit" });
  shots.forEach((f) => require("fs").unlinkSync(f));
  console.log(bad.length ? bad.join("\n") : "no errors");
};
main();
