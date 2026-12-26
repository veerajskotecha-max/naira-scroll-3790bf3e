/* node -r ./r7/swift.cjs r8/swipe.cjs <out.jpg> <w>x<h> <handle> [port]
   The thumb dresses her: a swipe on her ear, her neck and her wrist, half way and done; what is said must add up. */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, size, handle, port = "4813"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
const OPEN = ".cl-slot:not([data-own]) .cl-slide[data-now]:not([data-on]) .cl-take";

const read = () => {
  const num = (e) => {
    const t = e ? (e.querySelector(".cl-roll .cl-sr") || e).textContent : "";
    return t.includes("bag") ? 0 : Number(t.replace(/\D/g, ""));
  };
  const row = [...document.querySelectorAll(".cl-worn__foot button")].map((x) => [x.querySelector("b").textContent, num(x.querySelector("small"))]);
  return {
    row,
    total: num(document.querySelector(".cl-dock__sum")),
    sum: row.reduce((n, r) => n + r[1], 0),
    sheets: document.querySelectorAll(".cl-worn__sheet").length,
    line: !!document.querySelector(".cl-worn__edge"),
    how: !!document.querySelector(".cl-worn__how[data-on]"),
  };
};

const main = async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  const bad = [];
  const files = [];
  p.on("pageerror", (e) => bad.push(String(e)));
  p.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
  await p.waitForTimeout(2200);
  await p.evaluate(() => window.scrollTo({ top: innerHeight * 1.66, behavior: "instant" }));
  await p.waitForTimeout(1500);
  for (let i = 0; i < 2; i++) {
    const q = await (await p.$$(OPEN))[0].boundingBox();
    await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2);
    await p.waitForTimeout(1500);
  }
  await p.waitForTimeout(1500);
  const t = await c.newCDPSession(p);
  const touch = (type, x, y) => t.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const shot = async (n) => {
    const f = `${out}.${n}.png`;
    await p.screenshot({ path: f });
    files.push(f);
  };
  const where = (i) =>
    p.evaluate((k) => {
      const q = document.querySelectorAll(".cl-worn__ring")[k].getBoundingClientRect();
      return q.y + q.height / 2;
    }, i);
  const swipe = async (name, i, up, from, to, ms, stop) => {
    const y = (await where(i)) - up;
    await touch("touchStart", from, y);
    const n = 14;
    for (let k = 1; k <= n; k++) {
      await touch("touchMove", from + ((to - from) * k) / n, y + k * 0.4);
      await p.waitForTimeout(ms / n);
      if (stop && k === 8) {
        await p.waitForTimeout(260);
        await shot(`${name}-half`);
      }
    }
    await touch("touchEnd");
    await p.waitForTimeout(800);
  };
  /* With the times of a real flick: this computer is slower than a thumb. */
  const flick = async () => {
    const y = await where(0);
    const t0 = Date.now() / 1000;
    const send = (type, k) => t.send("Input.dispatchTouchEvent", { type, timestamp: t0 + k * 0.012, touchPoints: type === "touchEnd" ? [] : [{ x: W * 0.8 - k * 11, y }] });
    await send("touchStart", 0);
    for (let k = 1; k <= 7; k++) await send("touchMove", k);
    await send("touchEnd", 7.5);
    await p.waitForTimeout(900);
  };
  const say = async (name) => console.log(name.padEnd(8), JSON.stringify(await p.evaluate(read)));
  await say("before");
  await swipe("ear", 0, 0, W * 0.82, W * 0.24, 340, true);
  await say("ear");
  await swipe("second", 1, (await p.$$(".cl-worn__ring")).length > 2 ? 50 : 0, W * 0.86, W * 0.2, 340, true);
  await say("second");
  await shot("second-done");
  /* A page whose own piece comes in one colour has two places to change, not three. */
  if ((await p.$$(".cl-worn__ring")).length > 2) await swipe("hand", 2, 0, W * 0.88, W * 0.3, 340, true);
  await p.waitForTimeout(500);
  await say("hand");
  console.log("page    ", await p.evaluate(() => location.hash));
  await shot("hand-done");
  await swipe("back", 0, 0, W * 0.6, W * 0.52, 500, false);
  await say("early");
  await flick();
  await say("flick");
  const y0 = await p.evaluate(() => scrollY);
  await touch("touchStart", W / 2, H * 0.6);
  for (let i = 1; i <= 10; i++) {
    await touch("touchMove", W / 2 + i * 0.5, H * 0.6 - i * 12);
    await p.waitForTimeout(16);
  }
  await touch("touchEnd");
  await p.waitForTimeout(500);
  console.log("scrolled", (await p.evaluate(() => scrollY)) - y0);
  await b.close();
  execFileSync("python3", ["r7/row.py", out, ...files], { stdio: "inherit" });
  console.log(bad.length ? bad.slice(0, 6) : "no errors");
};
main();
