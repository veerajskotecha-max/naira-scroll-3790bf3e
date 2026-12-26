/* PAGE=<folder> node r6/frlamp.cjs <out.jpg> <own|none> [w] [h] : the packed page in a locked frame; what does the lamp have, and does it light up under a thumb? */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const [out, how = "own", w = "390", h = "844"] = process.argv.slice(2);
const root = path.join(__dirname, "..", process.env.PAGE || "page-v2");
const at = 4850;
const CSP = `default-src 'none'; script-src ${how === "own" ? "'self' " : ""}'unsafe-inline' https://cdnjs.cloudflare.com; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src data: https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'none'`;
const type = { ".html": "text/html; charset=utf-8", ".webp": "image/webp", ".js": "text/javascript; charset=utf-8" };
const page = http.createServer((q, s) => {
  const f = path.join(root, decodeURIComponent(q.url.split("?")[0]).replace(/^\/a\//, "") || "index.html");
  if (!f.startsWith(root) || !fs.existsSync(f)) return s.writeHead(404).end();
  s.writeHead(200, { "content-type": type[path.extname(f)] ?? "application/octet-stream", "content-security-policy": CSP, "x-content-type-options": "nosniff" }).end(fs.readFileSync(f));
});
const shell = http.createServer((q, s) =>
  s.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><meta name=viewport content="width=device-width"><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style><iframe sandbox="allow-scripts allow-popups allow-forms" src="http://127.0.0.1:${at}/a/index.html"></iframe>`),
);
const main = async () => {
  await Promise.all([new Promise((r) => page.listen(at, "127.0.0.1", r)), new Promise((r) => shell.listen(at + 1, "127.0.0.1", r))]);
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  p.on("console", (m) => console.log("said", m.type(), m.text().slice(0, 260)));
  p.on("pageerror", (e) => console.log("ERR", e.message.slice(0, 260)));
  await p.goto(`http://127.0.0.1:${at + 1}/`, { waitUntil: "load" });
  await p.waitForTimeout(2600);
  const f = p.frames()[1];
  const state = () =>
    f.evaluate(() => ({
      stage: [...document.querySelector(".cl-stage").attributes].map((a) => `${a.name}=${a.value}`).join(" ").slice(0, 200),
      gem: getComputedStyle(document.querySelector(".cl-gem")).visibility,
      size: [document.querySelector(".cl-gem").width, document.querySelector(".cl-gem").height],
      photos: Object.keys(window.photosOf ?? {}),
      scripts: [...document.querySelectorAll("script[src]")].map((s) => s.getAttribute("src")),
    }));
  console.log("behind the cover", JSON.stringify(await state()));
  await f.tap(".trial-cover button:nth-child(2)");
  const files = [];
  const shot = async (name) => { const o = out.replace(/\.jpg$/, `-${files.length}.png`); await p.screenshot({ path: o }); files.push(o); console.log(name, JSON.stringify(await state())); };
  await p.waitForTimeout(2600);
  await shot("open");
  const cdp = await c.newCDPSession(p);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: +w * 0.45, y: +h * 0.42 }] });
  for (let i = 1; i < 6; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: +w * 0.45 + i * 4, y: +h * 0.42 }] });
    await p.waitForTimeout(60);
  }
  await p.waitForTimeout(300);
  await shot("thumb");
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await b.close();
  page.close();
  shell.close();
};
main().catch((e) => { console.log("FAILED", e.message.slice(0, 500)); process.exit(1); });
