/* node r6/slow.cjs <out.jpg> <folder> [hash]: the packed page in a frame on a slow phone line, second by second, and once more with a tap that comes too early */
const http = require("http"), fs = require("fs"), path = require("path"), zlib = require("zlib");
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, dir, hash = ""] = process.argv.slice(2);
const root = path.join(__dirname, "..", dir);
const type = { ".html": "text/html; charset=utf-8", ".webp": "image/webp", ".js": "text/javascript; charset=utf-8" };
const s = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  if (u === "/shell") return r.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><meta name=viewport content="width=device-width"><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style><iframe sandbox="allow-scripts" src="/a/index.html#${hash}"></iframe>`);
  const f = path.join(root, u.replace(/^\/a\//, ""));
  if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404).end();
  const body = fs.readFileSync(f), text = /html|javascript/.test(type[path.extname(f)] || "");
  r.writeHead(200, { "content-type": type[path.extname(f)] || "application/octet-stream", ...(text && { "content-encoding": "gzip" }) }).end(text ? zlib.gzipSync(body) : body);
});
(async () => {
  await new Promise((r) => s.listen(4851, "127.0.0.1", r));
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const shots = [];
  for (const early of [false, true]) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await c.newPage();
    const bad = [];
    p.on("pageerror", (e) => bad.push(e.message.slice(0, 160)));
    const net = await c.newCDPSession(p);
    await net.send("Network.enable");
    await net.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6e6 / 8) * 0.9, uploadThroughput: 750e3 / 8 });
    const t0 = Date.now();
    p.goto("http://127.0.0.1:4851/shell").catch(() => {});
    const at = early ? [900, 1300, 2600, 4200, 6000, 8000] : [600, 1000, 1500, 2500, 4000, 6000];
    for (const [i, ms] of at.entries()) {
      await new Promise((r) => setTimeout(r, Math.max(0, ms - (Date.now() - t0))));
      const f = `${out}.${early ? "b" : "a"}${i}.png`;
      await p.screenshot({ path: f }).catch(() => {});
      if (fs.existsSync(f)) shots.push(f);
      if (early && i === 0) {
        await p.touchscreen.tap(195, 500);
        console.log("tapped at", Date.now() - t0, "ms");
      }
    }
    const fr = p.frames()[1];
    console.log(early ? "early tap" : "no tap", "| cover left:", await fr.evaluate(() => !!document.querySelector(".trial-cover")), "| page:", await fr.evaluate(() => !!document.querySelector("#root > .cl")), bad.length ? bad : "no errors");
    await c.close();
  }
  await b.close();
  s.close();
  execFileSync("python3", ["-c", `import sys\nsys.path.insert(0,'${path.join(__dirname, "../py")}')\nfrom PIL import Image\nI=[Image.open(f).convert('RGB').resize((260,563)) for f in sys.argv[2:]]\nS=Image.new('RGB',(266*6,1132),(220,0,220))\n[S.paste(x,(i%6*266,i//6*569)) for i,x in enumerate(I)]\nS.save(sys.argv[1],quality=90)`, out, ...shots]);
})();
