/*
  frame4.cjs <out folder> <w> <h>, for the page with the whole shop: the packed page inside a locked-down frame, as the private link shows it: no origin of its own,
  only its own files allowed. Says what is refused and whether everything on the page still works there. PAGE=<folder>
*/
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const [out, w = "390", h = "844"] = process.argv.slice(2);
const root = path.join(__dirname, "..", process.env.PAGE || "page-v4");
const at = +(process.env.AT || 4850);
const CSP = "default-src 'none'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src data: https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; media-src 'self' data: blob:";
const type = { ".html": "text/html; charset=utf-8", ".webp": "image/webp", ".js": "text/javascript" };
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
  p.on("response", (r) => r.status() >= 400 && tell(`${r.status()} ${r.url().replace(/.*\/a\//, "")}`));
  await p.goto(`http://127.0.0.1:${at + 1}/`); const f = () => p.frames()[1]; const W = (t) => p.waitForTimeout(t); const s = (n) => p.screenshot({ path: `${out}/${n}.png` }); await W(1800); await s("1-shop");
  const broken = () => f().evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth && (i.currentSrc || i.src)).map((i) => i.src.slice(-60)));
  const down = async () => f().evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 110)); } });
  await down(); await W(500); console.log("shop: cards", await f().locator(".ca-tile").count(), "broken", await broken());
  await f().locator('.ca-look [role="radio"]').nth(1).tap(); await W(700); await down(); await W(500); console.log("on her: broken", await broken()); await s("2-on-her"); await f().locator('.ca-look [role="radio"]').nth(0).tap(); await W(500);
  await f().evaluate(() => scrollTo(0, 0)); await W(400); await f().locator(".ca-put").nth(1).tap(); await W(900); await s("3-added");
  for (const h of ["emerald-deco-hoops", "monochrome-enamel-hoops", "pearl-legacy-necklace", "petite-pear-solitaire-necklace", "bold-nocturne-chain", "midnight-riviere-bracelet"]) { await f().evaluate((x) => { location.hash = x; }, h); await W(1200); await s("4-" + h); const t = await f().locator(".ca-first .ca-h").first().textContent().catch(() => "?"); await down(); await W(400); console.log(h, "|", t, "| broken", await broken()); }
  await f().evaluate(() => scrollTo(0, 0)); await W(500); await f().locator(".ca-first__foot .ca-buy").first().tap(); await W(1100); await s("5-bag"); console.log("bag:", (await f().locator(".ca-sum__total").last().innerText()).replace(/\s+/g, " "), "broken", await broken());
  for (const h of ["woven-gold-hoops", "navy-baguette-bracelet"]) { await f().evaluate((h) => { location.hash = h; }, h); await W(1500); await f().evaluate(() => document.querySelector(".ca-reels").scrollIntoView({ block: "center" })); await W(3500);
    console.log("film on", h, await f().evaluate(() => [...document.querySelectorAll(".ca-reels video")].map((v) => [v.src.slice(0, 5), v.videoWidth, +v.currentTime.toFixed(1), v.paused, v.dataset.runs ?? "-", v.error?.message ?? "ok"].join(" ")))); await s("7-film-" + h); }
  console.log(told.size ? [...told].map(([k, n]) => `${n}× ${k}`).join("\n") : "nothing refused"); await b.close(); page.close(); shell.close();
})();
