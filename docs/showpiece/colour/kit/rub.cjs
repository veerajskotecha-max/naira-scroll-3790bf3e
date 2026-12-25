/* node rub.cjs <out.jpg> <port> <handle>   a thumb drawn slowly across the jewel: the light goes with it, no photograph opens, the page does not move */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, port, handle] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  p.on("pageerror", (e) => console.log("ERR", e.message.slice(0, 300)));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(2600);
  const s = await c.newCDPSession(p);
  const touch = (type, x, y) => s.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const shots = [];
  const shot = async (n) => {
    const f = out.replace(/\.jpg$/, `-${n}.png`);
    await p.screenshot({ path: f });
    shots.push(f);
  };
  const say = (w) => p.evaluate(() => ({ y: scrollY, view: !!document.querySelector(".cl-view"), light: document.querySelector(".cl-sheet:last-child .cl-jewel:not([data-far]) .cl-glint")?.style.transform, hash: location.hash })).then((v) => console.log(w.padEnd(14), JSON.stringify(v)));
  await say("before");
  await shot(0);
  await touch("touchStart", 60, 420);
  for (let i = 0; i <= 5; i++) {
    for (let k = 0; k < 6; k++) {
      await touch("touchMove", 60 + (i * 6 + k) * 8, 420 + (k % 2));
      await p.waitForTimeout(22);
    }
    await p.waitForTimeout(160);
    await say("thumb at " + (60 + (i * 6 + 5) * 8));
    await shot(i + 1);
  }
  await touch("touchEnd");
  await p.waitForTimeout(900);
  await say("let go");
  await shot(7);
  await b.close();
  execFileSync("python3", ["sheet.py", out, "8", "0.62", ...shots], { stdio: "inherit" });
})();
