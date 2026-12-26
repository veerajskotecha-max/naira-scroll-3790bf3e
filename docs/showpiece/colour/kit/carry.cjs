/* node carry.cjs <out.jpg> <handle> <tile number> [port]   the picture of a tile carried to the next page, frame by frame; then the photo viewer: whole, filled */
const { chromium } = require("playwright");
const fs = require("fs");
const { execFileSync } = require("child_process");
const [out, handle, tile = "2", port = "4813"] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  const bad = [];
  p.on("pageerror", (e) => bad.push(e.message));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(1500);
  const t = p.locator(".cl-ways button").nth(+tile);
  await t.scrollIntoViewIfNeeded();
  await p.waitForTimeout(900);
  const cdp = await c.newCDPSession(p);
  const frames = [];
  let t0 = 0;
  cdp.on("Page.screencastFrame", (f) => { frames.push([Date.now() - t0, f.data]); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => 0); });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 80, everyNthFrame: 1 });
  t0 = Date.now();
  await t.tap();
  await p.waitForTimeout(2600);
  await cdp.send("Page.stopScreencast");
  const pick = [0, 120, 240, 360, 480, 620, 800, 1100, 1500, 2300].map((ms) => frames.reduce((a, f) => (Math.abs(f[0] - ms) < Math.abs(a[0] - ms) ? f : a), frames[0]));
  const files = pick.map((f, i) => { const n = `${out}.${i}.jpg`; fs.writeFileSync(n, Buffer.from(f[1], "base64")); return n; });
  await p.touchscreen.tap(230, 380);
  await p.waitForTimeout(900);
  for (const n of ["v1", "v2"]) {
    await p.screenshot({ path: `${out}.${n}.jpg`, type: "jpeg", quality: 85 });
    files.push(`${out}.${n}.jpg`);
    await p.touchscreen.tap(200, 420);
    await p.waitForTimeout(900);
  }
  console.log(frames.length, "frames", pick.map((f) => f[0]).join(" "), await p.evaluate(() => location.hash));
  await b.close();
  execFileSync("python3", ["-c", "import sys\nfrom PIL import Image\na=[Image.open(x).convert('RGB').resize((390,844)) for x in sys.argv[2:]]; o=Image.new('RGB',(6*396-6,2*850-6),'white')\nfor i,x in enumerate(a): o.paste(x,((i%6)*396,(i//6)*850))\no.save(sys.argv[1],quality=88)", out, ...files]);
  files.forEach((f) => fs.unlinkSync(f));
  console.log(bad.length ? bad : "no errors");
})();
