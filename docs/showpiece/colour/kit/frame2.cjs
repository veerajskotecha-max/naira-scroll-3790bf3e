/*
  frame2.cjs <out folder> <w> <h> <own|none>: the packed page inside a locked-down frame, as a private page is shown: no origin of its own,
  only its own files allowed. `own`: its own script files may load. `none`: not even those. Says what is refused, and whether the
  word, the stone or its stand-in, the strips, the bag, the photographs, the menu and Back work.
*/
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const [out, w = "390", h = "844", how = "own"] = process.argv.slice(2);
const at = how === "own" ? 4830 : 4840;
const CSP = `default-src 'none'; script-src ${how === "own" ? "'self' " : ""}'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src data: https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'`;
const type = { ".html": "text/html; charset=utf-8", ".webp": "image/webp", ".js": "text/javascript; charset=utf-8" };
const page = http.createServer((q, s) => {
  const f = path.join(__dirname, process.env.PAGE || "page", decodeURIComponent(q.url.split("?")[0]).replace(/^\/a\//, "") || "index.html");
  if (!f.startsWith(path.join(__dirname, process.env.PAGE || "page")) || !fs.existsSync(f)) return s.writeHead(404).end();
  s.writeHead(200, { "content-type": type[path.extname(f)] ?? "application/octet-stream", "content-security-policy": CSP, "x-content-type-options": "nosniff" }).end(fs.readFileSync(f));
});
const shell = http.createServer((q, s) =>
  s
    .writeHead(200, { "content-type": "text/html" })
    .end(`<!doctype html><meta name=viewport content="width=device-width"><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style><iframe sandbox="allow-scripts allow-popups allow-forms" src="http://127.0.0.1:${at}/a/index.html${q.url.includes("?") ? "#" + q.url.split("?")[1] : ""}"></iframe>`),
);
(async () => {
  await Promise.all([new Promise((r) => page.listen(at, "127.0.0.1", r)), new Promise((r) => shell.listen(at + 1, "127.0.0.1", r))]);
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  /* The clock of the page never runs faster than a good phone draws: this computer has no drawing chip. */
  await c.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); let last = 0, now = 0; window.requestAnimationFrame = (f) => r((t) => { if (t !== last) { now += Math.min(16.7, last ? t - last : 16.7); last = t; } f(now); }); });
  const p = await c.newPage();
  p.setDefaultTimeout(7000);
  const told = new Map();
  const tell = (x) => told.set(x, (told.get(x) || 0) + 1);
  p.on("console", (m) => /error|warn/.test(m.type()) && tell("SAID " + m.text().replace(/p\/[a-z0-9-]+\.webp|g\/[a-z0-9-]+\.js/g, "<file>").slice(0, 190)));
  p.on("pageerror", (e) => tell("ERR " + e.message.slice(0, 220)));
  fs.mkdirSync(out, { recursive: true });
  let n = 0;
  const shot = async (name) => p.screenshot({ path: `${out}/${String(++n).padStart(2, "0")}-${name}.jpg`, type: "jpeg", quality: 88 });
  await p.goto(`http://127.0.0.1:${at + 1}/?rouge-baguette-bracelet`, { waitUntil: "load" });
  await p.waitForTimeout(2600);
  const f = p.frames()[1];
  const q = (fn, a) => f.evaluate(fn, a);
  const word = () => q(() => document.querySelector(".cl-sheet:last-child .cl-word")?.innerText.replace(/[\s\u200c]/g, ""));
  const say = (what, v) => console.log(what.padEnd(34), typeof v === "string" ? v : JSON.stringify(v));
  say("origin and lettering", await q(() => [self.origin, document.fonts.check('40px "Velista"')]));
  say("the cover says", await q(() => document.querySelector(".trial-cover")?.innerText.replace(/\s+/g, " ") ?? "no cover"));
  await shot("cover");
  await f.tap(".trial-cover button:nth-child(2)");
  await p.waitForTimeout(1700);
  say("the cover is gone", await q(() => !document.querySelector(".trial-cover") && !document.documentElement.classList.contains("trial-shut") && !document.querySelector("#root > .cl").inert));
  say("opens on", await word());
  await shot("first");
  /* A thumb held on the jewel: does the light come? The picture before and after must differ there. */
  const cdp = await c.newCDPSession(p);
  const lit = async () => (await p.screenshot({ clip: { x: +w * 0.2, y: +h * 0.36, width: +w * 0.6, height: +h * 0.2 } })).length;
  await p.waitForTimeout(1500);
  const dark = await lit();
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: +w * 0.45, y: +h * 0.42 }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: +w * 0.47, y: +h * 0.42 }] });
  await p.waitForTimeout(700);
  say("the light under a thumb", [dark, await lit()]);
  await shot("lamp");
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await p.waitForTimeout(500);
  await q(() => scrollTo({ top: 0.4 * innerHeight, behavior: "instant" }));
  await p.waitForTimeout(1200);
  say("the stone", await q(() => ({ drawn: getComputedStyle(document.querySelector(".cl-gem")).visibility, stand_in: getComputedStyle(document.querySelector(".cl-her")).visibility })));
  await shot("stone");
  await q(() => scrollTo({ top: 1.66 * innerHeight, behavior: "instant" }));
  await p.waitForTimeout(1200);
  await f.tap('[data-slot="ear"] [data-now] .cl-take', { force: true });
  await p.waitForTimeout(1300);
  await shot("picked");
  await f.tap(".cl-dock .cl-buy");
  await p.waitForTimeout(2300);
  say("in the bag", await q(() => document.querySelectorAll(".cl-block").length));
  await shot("bag");
  await f.tap(".cl-bag .cl-x");
  await p.waitForTimeout(700);
  await f.tap('[data-slot="neck"] [data-now] .cl-take', { force: true });
  await p.waitForTimeout(900);
  await f.tap(".cl-dock .cl-buy");
  await p.waitForTimeout(2300);
  say("she stands in the bag", await q(() => document.querySelectorAll(".cl-portrait img").length));
  await shot("bag-with-her");
  await f.tap(".cl-bag .cl-x");
  await p.waitForTimeout(700);
  await q(() => scrollTo({ top: 0, behavior: "instant" }));
  /* Tapped while they still slide in, the test's own hand scrolls the page to them, and there they are hidden. */
  await p.waitForTimeout(2200);
  await f.tap(".cl-stone:nth-child(4)");
  await p.waitForTimeout(1300);
  say("another stone", await word());
  await q(() => scrollTo({ top: 0.4 * innerHeight, behavior: "instant" }));
  await p.waitForTimeout(1300);
  say("its stone too", await q(() => getComputedStyle(document.querySelector(".cl-gem")).visibility));
  await shot("stone-2");
  await q(() => scrollTo({ top: 0, behavior: "instant" }));
  await p.waitForTimeout(700);
  await f.tap(".cl-head__btn");
  await p.waitForTimeout(800);
  await f.tap(".trial-list li:nth-child(4) button");
  await p.waitForTimeout(1900);
  say("from the menu", await word());
  await shot("next-page");
  await p.touchscreen.tap(+w * 0.5, +h * 0.45);
  await p.waitForTimeout(1200);
  say("its photograph", await q(() => !!document.querySelector(".cl-view")));
  await shot("photo");
  await p.goBack().catch(() => {});
  await p.waitForTimeout(900);
  const alive = p.frames()[1];
  say("after one Back", await alive.evaluate(() => ({ photo: !!document.querySelector(".cl-view"), word: document.querySelector(".cl-sheet:last-child .cl-word")?.innerText.replace(/[\s\u200c]/g, "") })).catch((e) => e.message.slice(0, 100)));
  console.log(told.size ? [...told].map(([k, v]) => `${v} x ${k}`).join("\n") : "nothing refused");
  await b.close();
  page.close();
  shell.close();
})().catch((e) => (console.log("FAILED", e.message.slice(0, 1200)), process.exit(1)));
