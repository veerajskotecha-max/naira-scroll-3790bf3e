/* node r6/cover.cjs <out.jpg> <folder>: the cover in a frame on four phones, and its opening, picture by picture */
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, dir] = process.argv.slice(2);
const root = path.join(__dirname, "..", dir);
const type = { ".html": "text/html; charset=utf-8", ".webp": "image/webp", ".js": "text/javascript; charset=utf-8" };
const s = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  if (u === "/shell") return r.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><meta name=viewport content="width=device-width"><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style><iframe sandbox="allow-scripts" src="/a/index.html#${q.url.split("?")[1] || ""}"></iframe>`);
  const f = path.join(root, u.replace(/^\/a\//, ""));
  if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { "content-type": type[path.extname(f)] || "application/octet-stream" }).end(fs.readFileSync(f));
});
(async () => {
  await new Promise((r) => s.listen(4852, "127.0.0.1", r));
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const shots = [], bad = [];
  const page = async (w, h, hash = "") => {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
    const p = await c.newPage();
    p.on("pageerror", (e) => bad.push(e.message.slice(0, 160)));
    await p.goto(`http://127.0.0.1:4852/shell?${hash}`);
    await p.waitForTimeout(2600);
    return p;
  };
  const shot = async (p, n) => { const f = `${out}.${n}.png`; await p.screenshot({ path: f }); shots.push(f); };
  for (const [w, h, hash] of [[390, 844], [360, 640], [375, 553], [390, 700, "bold-dome-huggies"]]) { const p = await page(w, h, hash); await shot(p, `c${w}x${h}`); await p.context().close(); }
  const p = await page(390, 844);
  await p.touchscreen.tap(83, 190);
  for (let i = 0; i < 4; i++) { await p.waitForTimeout(i ? 160 : 120); await shot(p, `o${i}`); }
  await p.waitForTimeout(1800);
  await shot(p, "z");
  const f = p.frames()[1];
  console.log("cover left:", await f.evaluate(() => !!document.querySelector(".trial-cover")), "| shut:", await f.evaluate(() => document.documentElement.className), "| word:", await f.evaluate(() => [...document.querySelectorAll(".cl-word")].map((x) => x.innerText).join()), bad.length ? bad : "no errors");
  await b.close();
  s.close();
  execFileSync("python3", ["-c", `import sys\nsys.path.insert(0,'${path.join(__dirname, "../py")}')\nfrom PIL import Image\nI=[Image.open(f).convert('RGB') for f in sys.argv[2:]]\nI=[x.resize((round(x.width*.56),round(x.height*.56)),Image.LANCZOS) for x in I]\nn=len(I);W=sum(x.width+6 for x in I);H=max(x.height for x in I)\nS=Image.new('RGB',(W,H),(220,0,220))\nx=0\nfor i in I: S.paste(i,(x,0)); x+=i.width+6\nS.save(sys.argv[1],quality=91)\nprint(S.size)`, out, ...shots], { stdio: "inherit" });
})();
