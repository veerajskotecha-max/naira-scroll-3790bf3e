/* node r8/bar.cjs <out.jpg> <handles> <screens> [port] [bar] : the film as it stands in a phone's browser with its bar showing (upper row) and with the bar gone (lower row). Headless Chromium has no bar, so its two heights are written in by hand. */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const [out, handles, at, port = "4813", bar = "60"] = process.argv.slice(2);
const W = 390, SMALL = 664, BAR = +bar;
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const d = out + "-d"; fs.mkdirSync(d, { recursive: true });
  const steps = at.split(",").map(Number), rows = [];
  for (const n of handles.split(",")) for (const showing of [true, false]) rows.push([n, showing]);
  await Promise.all(rows.map(async ([n, showing], k) => {
    const c = await b.newContext({ viewport: { width: W, height: showing ? SMALL : SMALL + BAR }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
    const p = await c.newPage();
    p.on("pageerror", (e) => console.log("BAD", n, e.message));
    await p.addInitScript(([lvh, bar]) => {
      addEventListener("DOMContentLoaded", () => {
        const s = document.createElement("style");
        s.textContent = `.cl-scene { height: calc(${lvh}px * (1 + var(--film))) !important; } .cl-stage { --bar: ${bar}px !important; height: ${lvh}px !important; }`;
        document.head.append(s);
      });
    }, [SMALL + BAR, BAR]);
    await p.goto(`http://127.0.0.1:${port}/#${n}`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.waitForTimeout(1800);
    for (const [i, y] of steps.entries()) {
      await p.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y * (SMALL + BAR));
      await p.waitForTimeout(1100);
      await p.screenshot({ path: `${d}/${String(k).padStart(2, "0")}${String(i).padStart(2, "0")}.png` });
    }
  }));
  await b.close();
  execFileSync("python3", ["grid20.py", d, String(steps.length), "0.5", out], { stdio: "inherit" });
  console.log("done");
})();
