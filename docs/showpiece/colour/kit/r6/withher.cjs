/* node r6/withher.cjs <out.jpg> <w>x<h> <handle> [port] : she comes from the page into the bag; a piece is taken out; another is put in; the bag is opened again from the head of the page. Each in steps. */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const [out, size, handle, port = "4813"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);
const main = async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  const bad = [];
  p.on("pageerror", (e) => bad.push(e.message));
  p.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(900);
  const dir = out + "-d";
  fs.mkdirSync(dir, { recursive: true });
  let n = 0;
  const shot = (name) => p.screenshot({ path: `${dir}/${String(n++).padStart(2, "0")}-${name}.png` });
  const tapOn = async (el) => {
    const r = await el.boundingBox();
    await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  };
  const hold = (t) =>
    p.evaluate((t) => {
      for (const a of document.getAnimations()) {
        if (!a.effect?.target?.closest?.(".cl-bag")) continue;
        a.pause();
        a.currentTime = t;
      }
    }, t);
  const play = () => p.evaluate(() => document.getAnimations().forEach((a) => a.play()));
  const steps = async (name, at) => {
    for (const t of at) {
      await hold(t);
      await shot(name + t);
    }
    await play();
  };
  await p.evaluate(() => scrollTo({ top: 1.66 * innerHeight, behavior: "instant" }));
  await p.waitForTimeout(1300);
  const take = async () => tapOn((await p.$$(".cl-slide[data-now]:not([data-on]) .cl-take"))[0]);
  await take();
  await p.waitForTimeout(800);
  await take();
  await p.waitForSelector(".cl-worn[data-still]", { timeout: 9000 });
  await p.waitForTimeout(700);
  await shot("her");
  await tapOn(await p.$(".cl-dock .cl-buy"));
  await p.waitForSelector(".cl-portrait img", { timeout: 6000 }).catch(() => bad.push("she did not come"));
  await steps("open", [0, 110, 220, 340, 480, 700]);
  await p.waitForTimeout(900);
  /* The necklace comes off. */
  await tapOn(await p.$(".cl-block:nth-child(2) .cl-block__say .cl-out"));
  await p.waitForTimeout(30);
  await steps("off", [60, 160, 240]);
  await p.waitForTimeout(120);
  await steps("then", [60, 200, 420]);
  await p.waitForTimeout(700);
  await shot("two");
  /* And another one on, from the row of offers. */
  const want = await p.evaluateHandle(() => {
    const all = [...document.querySelectorAll(".cl-bag .cl-ideas button")];
    return all.find((e) => /neck|chain/i.test(e.getAttribute("aria-label"))) ?? all[0];
  });
  await want.scrollIntoViewIfNeeded();
  await p.waitForTimeout(500);
  await shot("before");
  await tapOn(want);
  await p.waitForSelector(".cl-portrait img", { timeout: 6000 }).catch(() => bad.push("she did not come back"));
  await steps("on", [40, 160, 300, 480, 640]);
  await p.waitForTimeout(1100);
  await shot("three");
  /* Shut, and opened again from the top of the page. */
  await tapOn(await p.$(".cl-bag .cl-x"));
  await p.waitForTimeout(700);
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await p.waitForTimeout(900);
  const bagButton = await p.$(".cl-head button[aria-label*='bag' i]");
  if (bagButton) {
    await tapOn(bagButton);
    await p.waitForTimeout(60);
    await steps("again", [120, 300]);
    await p.waitForTimeout(700);
    await shot("up");
  } else bad.push("no bag button");
  execFileSync("python3", ["grid20.py", dir, "9", "0.55", out]);
  console.log(n, "pictures", bad.length ? "BAD " + [...new Set(bad)].slice(0, 5).join(" | ") : "no errors");
  await b.close();
};
main().catch((e) => {
  console.log(e.message);
  process.exit(1);
});
