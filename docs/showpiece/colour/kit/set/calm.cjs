/* node set/calm.cjs <out.jpg> <w>x<h> <port> <handles> <screens> : the way in with motion switched off in the phone's settings */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const [out, size, port, handles, at] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const d = out + "-d"; fs.mkdirSync(d, { recursive: true });
  await Promise.all(handles.split(",").map(async (n, k) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    const p = await c.newPage();
    p.on("pageerror", (e) => console.log("BAD", n, e.message));
    await p.goto(`http://127.0.0.1:${port}/#${n}`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.waitForTimeout(1500);
    for (const [i, y] of at.split(",").entries()) {
      await p.evaluate((v) => scrollTo({ top: v * innerHeight, behavior: "instant" }), +y);
      await p.waitForTimeout(450);
      await p.screenshot({ path: `${d}/${k}${String(i).padStart(2, "0")}.png` });
    }
  }));
  await b.close();
  execFileSync("python3", ["grid20.py", d, String(at.split(",").length), "0.5", out], { stdio: "inherit" });
})();
