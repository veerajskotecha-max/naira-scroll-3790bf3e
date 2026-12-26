/* node r7/ways.cjs [port] [only these letters]  —  every way a thumb can come at the bracelet, and what the page must be like afterwards. Pictures of the end of each in r7/ck/ways.jpg */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const [port = "4813", only = ""] = process.argv.slice(2);
const N = "navy-baguette-bracelet";
const clock = () => {
  /* This computer has no graphics chip: time goes no faster than a phone would draw. */
  const r = window.requestAnimationFrame.bind(window);
  let [last, now] = [0, 0];
  window.requestAnimationFrame = (f) => r((t) => { if (t !== last) { now += last ? Math.min(t - last, 16.7) : 0; last = t; } f(now); });
};
const ways = {
  A: ["short and back", "Navy", async ({ line, up }) => { await line([.8, .45], [.7, .45], 160); await line(null, [.8, .45], 160); await up(); }],
  B: ["to and fro", "Rouge", async ({ line, up }) => { await line([.85, .45], [.2, .45], 300); await line(null, [.8, .45], 300); await line(null, [.35, .45], 250); await up(); }],
  C: ["a flick", "Rouge", async ({ line, up }) => { await line([.62, .45], [.45, .45], 70); await up(); }],
  D: ["the other way round", "silver", async ({ line, up }) => { await line([.15, .5], [.85, .45], 350); await up(); }],
  E: ["two strokes at once", "Pink", async ({ line, up, wait }) => { await line([.85, .45], [.15, .45], 260); await up(); await wait(40); await line([.85, .45], [.15, .45], 260); await up(); }],
  F: ["a stone tapped while they turn", "Amethyst", async ({ line, up, tap }) => { await line([.85, .45], [.15, .45], 260); await up(); await tap("Amethyst"); }],
  G: ["the first colour tapped while they turn", "Navy", async ({ line, up, tap }) => { await line([.85, .45], [.4, .45], 200); await up(); await tap("Navy"); }],
  H: ["the page scrolled while they turn", "Rouge", async ({ line, up, p, wait }) => { await line([.85, .45], [.15, .45], 260); await up(); await p.evaluate(() => window.scrollTo(0, 500)); await wait(1200); await p.evaluate(() => window.scrollTo(0, 0)); }],
  I: ["a stroke while a colour floods in", "", async ({ line, up, tap, wait }) => { await tap("Noir"); await wait(170); await line([.85, .45], [.15, .45], 260); await up(); }],
  J: ["a tap", "Navy", async ({ line, up }) => { await line([.5, .5], [.5, .5], 40); await up(); }, { view: true }],
  K: ["a held thumb", "Navy", async ({ line, up, wait }) => { await line([.5, .5], [.505, .5], 60); await wait(900); await up(); }],
  L: ["without motion", "Rouge", async ({ line, up }) => { await line([.85, .45], [.4, .45], 260); await up(); }, { calm: true }],
  M: ["without the light", "Rouge", async ({ line, up }) => { await line([.85, .45], [.15, .45], 300); await up(); }, { nogl: true }],
  O: ["a scroll that leans", "Navy", async ({ line, up }) => { await line([.55, .7], [.45, .25], 260); await up(); }, { scrolled: true }],
  P: ["a stroke while the light first passes", "Rouge", async ({ line, up }) => { await line([.85, .45], [.15, .45], 260); await up(); }, { early: 1 }],
  Q: ["a scroll while the light first passes", "Navy", async ({ p, wait }) => { await p.evaluate(() => window.scrollTo(0, 600)); await wait(900); await p.evaluate(() => window.scrollTo(0, 0)); }, { early: 1 }],
  R: ["a stone tapped while the light first passes", "Crystal", async ({ tap }) => { await tap("Crystal"); }, { early: 1 }],
  S: ["its own stone tapped while the light first passes", "Navy", async ({ tap, wait }) => { await tap("Navy"); await wait(14000); }, { early: 1 }],
  T: ["small phone", "Rouge", async ({ line, up }) => { await line([.85, .45], [.15, .45], 300); await up(); }, { size: [360, 640] }],
  U: ["a mouse", "Rouge", async ({ p, wait }) => { await p.mouse.move(800, 330); await p.mouse.down(); for (let i = 1; i <= 18; i++) { await p.mouse.move(800 - i * 18, 330); await wait(14); } await p.mouse.up(); }, { size: [1280, 800], mouse: true }],
  V: ["a call comes in the middle", "Rouge", async ({ line, cancel }) => { await line([.85, .45], [.3, .45], 260); await cancel(); }],
  W: ["seven strokes, all the way round", "Navy", async ({ line, up, wait }) => { for (let i = 0; i < 7; i++) { await line([.85, .45], [.15, .45], 200); await up(); await wait(430); } }],
};
(async () => {
  const shots = [];
  const names = Object.keys(ways).filter((k) => !only || only.includes(k));
  let wrong = 0;
  const run = async (k) => {
    const [what, want, act, o = {}] = ways[k];
    const [W, H] = o.size ?? [390, 844];
    const b = await chromium.launch({ args: o.nogl ? ["--disable-gpu", "--disable-webgl", "--disable-3d-apis"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
    const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: !o.mouse, isMobile: !o.mouse, reducedMotion: o.calm ? "reduce" : "no-preference" });
    await c.addInitScript(clock);
    const p = await c.newPage();
    const bad = [];
    p.on("pageerror", (e) => bad.push(String(e)));
    p.on("console", (m) => m.type() === "error" && !/net::ERR|Failed to load/.test(m.text()) && bad.push(m.text().slice(0, 300)));
    await p.goto(`http://127.0.0.1:${port}/#${N}`, { waitUntil: "load" });
    await p.waitForSelector(".cl-stage[data-awake]", { timeout: 15000 });
    if (o.early) await p.waitForSelector(".cl-coat[data-next]", { state: "attached", timeout: 30000 }).catch(() => bad.push("no hint")), await p.waitForTimeout(500);
    else await p.waitForTimeout(o.calm || o.nogl ? 2500 : 11000);
    const cdp = await c.newCDPSession(p);
    const send = (type, at) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at ? [{ x: at[0] * W, y: at[1] * H }] : [] });
    let here = null;
    const wait = (ms) => p.waitForTimeout(ms);
    const line = async (from, to, ms) => {
      if (from) await send("touchStart", (here = from));
      const [a, n] = [here, Math.max(3, Math.round(ms / 16))];
      for (let i = 1; i <= n; i++) { await send("touchMove", (here = [a[0] + ((to[0] - a[0]) * i) / n, a[1] + ((to[1] - a[1]) * i) / n])); await wait(ms / n); }
    };
    const tap = (name) => p.evaluate((name) => { const el = [...document.querySelectorAll(".cl-foot button, .cl-foot a")].find((x) => (x.getAttribute("aria-label") ?? x.textContent).toLowerCase().includes(name.toLowerCase())); if (!el) throw new Error("no stone " + name); el.click(); }, name);
    await act({ p, wait, line, tap, up: () => send("touchEnd"), cancel: () => send("touchCancel") }).catch((e) => bad.push(String(e).slice(0, 200)));
    await p.waitForTimeout(3200);
    const is = await p.evaluate(() => ({ name: document.querySelector("h1").textContent, word: document.querySelector(".cl-sheet:last-child .cl-word").textContent, hash: location.hash, sheets: document.querySelectorAll(".cl-sheet").length, next: document.querySelectorAll(".cl-sheets [data-next]").length, cut: [...document.querySelectorAll(".cl-coat")].filter((x) => x.style.clipPath && x.style.clipPath !== "none").length, view: !!document.querySelector(".cl-view"), y: Math.round(scrollY), field: document.querySelector(".cl-sheet:last-child")?.style.background || "" }));
    const f = `r7/ck/way-${k}.png`;
    await p.screenshot({ path: f });
    shots.push([k, f]);
    await b.close();
    const faults = [want && !is.name.includes(want) && `should be ${want}`, is.sheets !== 1 && `${is.sheets} sheets`, is.next && "the next colour is still there", is.cut && "still cut", is.view !== !!o.view && (is.view ? "the photos opened" : "the photos did not open"), !!is.y !== !!o.scrolled && `scrolled ${is.y}`, ...bad].filter(Boolean);
    wrong += faults.length ? 1 : 0;
    console.log(k, what.padEnd(48), is.name, "|", is.word, "|", faults.length ? "WRONG: " + faults.join("; ") : "right");
  };
  const todo = [...names];
  await Promise.all([0, 1, 2].map(async () => { while (todo.length) await run(todo.shift()); }));
  shots.sort((a, b) => a[0].localeCompare(b[0]));
  execFileSync("python3", ["r7/grid.py", "r7/ck/ways.jpg", "8", ...shots.map((s) => s[1])], { stdio: "inherit" });
  console.log(wrong ? `${wrong} wrong` : "all right");
})();
