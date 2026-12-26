/*
  frame3.cjs <out folder> <w> <h>: the packed page inside a locked-down frame, as the private link shows it: no origin of its own,
  only its own files allowed. Says what is refused and whether everything on the page still works there. PAGE=<folder>
*/
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const [out, w = "390", h = "844"] = process.argv.slice(2);
const root = path.join(__dirname, process.env.PAGE || "page-v4");
const at = +(process.env.AT || 4850);
const CSP = "default-src 'none'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src data: https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'";
const type = { ".html": "text/html; charset=utf-8", ".webp": "image/webp" };
const page = http.createServer((q, s) => {
  const f = path.join(root, decodeURIComponent(q.url.split("?")[0]).replace(/^\/a\//, "") || "index.html");
  if (!f.startsWith(root) || !fs.existsSync(f)) return s.writeHead(404).end();
  s.writeHead(200, { "content-type": type[path.extname(f)] ?? "application/octet-stream", "content-security-policy": CSP, "x-content-type-options": "nosniff" }).end(fs.readFileSync(f));
});
const shell = http.createServer((q, s) => s.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><meta name=viewport content="width=device-width"><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style><iframe sandbox="allow-scripts allow-popups allow-forms" src="http://127.0.0.1:${at}/a/index.html"></iframe>`));
(async () => {
  await Promise.all([new Promise((r) => page.listen(at, "127.0.0.1", r)), new Promise((r) => shell.listen(at + 1, "127.0.0.1", r))]);
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  p.setDefaultTimeout(6000);
  const told = new Map();
  const tell = (x) => told.set(x, (told.get(x) || 0) + 1);
  p.on("console", (m) => /error|warn/.test(m.type()) && tell("SAID " + m.text().replace(/p\/[a-z0-9-]+\.webp/g, "<file>").slice(0, 190)));
  p.on("pageerror", (e) => tell("ERR " + e.message.slice(0, 220)));
  fs.mkdirSync(out, { recursive: true });
  let n = 0;
  const shot = (name) => p.screenshot({ path: `${out}/${String(++n).padStart(2, "0")}-${name}.jpg`, type: "jpeg", quality: 88 });
  const ok = (t, v) => console.log(v ? "ok  " : "BAD ", t);
  await p.goto(`http://127.0.0.1:${at + 1}/`, { waitUntil: "load" });
  await p.waitForTimeout(900);
  const f = p.frames()[1];
  const q = (fn, a) => f.evaluate(fn, a);
  const h1 = () => q(() => document.querySelector("h1").textContent.replace(/\u200c/g, ""));
  ok("no origin of its own, letters are there", (await q(() => self.origin)) === "null" && (await q(() => document.fonts.check('40px "Velista"') && document.fonts.check('16px "Jost"'))));
  ok("the jewel is in", await q(() => !!document.querySelector(".ca-jewel[data-in]")));
  await shot("first");
  await p.waitForTimeout(3000);
  const cdp = await c.newCDPSession(p);
  const T = (kind, X, Y) => cdp.send("Input.dispatchTouchEvent", { type: kind, touchPoints: kind === "touchEnd" ? [] : [{ x: X, y: Y }] });
  const Y = +h * 0.42;
  await T("touchStart", +w * 0.8, Y);
  for (let i = 1; i <= 14; i++) { await T("touchMove", +w * 0.8 - i * 13, Y); await p.waitForTimeout(14); }
  await shot("drawing");
  await T("touchEnd");
  await p.waitForTimeout(1100);
  ok("the thumb turns the stones", /Rouge/i.test(await h1()));
  await f.tap(".ca-stones button:nth-of-type(1)").catch(() => f.tap('.ca-stones [aria-label^="Navy"]'));
  await p.waitForTimeout(1000);
  ok("a tap on a small stone", /Navy/i.test(await h1()));
  await f.tap(".ca-jewel > button");
  await p.waitForTimeout(600);
  ok("the photographs open", await q(() => !!document.querySelector(".ca-view")));
  await shot("photographs");
  await p.goBack().catch(() => {});
  await p.waitForTimeout(500);
  if (await q(() => !!document.querySelector(".ca-view"))) { console.log("note  Back does not reach into the frame; closed by its cross"); await f.tap(".ca-view .ca-x"); await p.waitForTimeout(500); }
  ok("and close", await q(() => !document.querySelector(".ca-view")) && !p.isClosed());
  await q(() => document.querySelector(".ca-wear").scrollIntoView());
  await p.waitForTimeout(700);
  await shot("wear");
  await f.tap(".ca-wear .ca-buy");
  await p.waitForTimeout(900);
  ok("all three are in the bag", (await q(() => document.querySelectorAll(".ca-bag__rows li").length)) === 3);
  console.log("      " + (await q(() => document.querySelector(".ca-sum").innerText.replace(/\s+/g, " "))));
  await shot("bag");
  await f.tap(".ca-bag .ca-x");
  await p.waitForTimeout(500);
  await q(() => scrollTo(0, 0));
  await p.waitForTimeout(400);
  await f.tap(".ca-head button");
  await p.waitForTimeout(600);
  await shot("menu");
  await f.locator(".ca-over li button").nth(4).tap();
  await p.waitForTimeout(900);
  ok("another page from the menu", !/Navy/i.test(await h1()));
  await shot("another");
  const H = await q(() => document.scrollingElement.scrollHeight);
  for (let y = 0; y < H; y += +h * 0.8) { await q((y) => scrollTo(0, y), y); await p.waitForTimeout(90); }
  ok("no picture missing", await q(() => [...document.images].every((i) => !i.complete || i.naturalWidth > 0)));
  for (const [t, k] of told) console.log(`${k}x ${t}`);
  await b.close();
  page.close();
  shell.close();
})().catch((e) => { console.log("STOPPED", e.message.split("\n")[0]); process.exit(1); });
