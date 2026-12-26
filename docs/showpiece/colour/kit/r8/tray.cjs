/* node -r ./r7/swift.cjs r8/tray.cjs <out.jpg> <w>x<h> <handle> [port]
   The row under her: a piece is tapped, its others open, one is taken, one is taken off; what is said must add up at every step. */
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
  const over = [...document.querySelectorAll(".cl-worn__foot button, .cl-worn__rail small, .cl-worn__rail b, .cl-tri__head h2, .cl-tri__head p, .cl-worn__how, .cl-worn__foot p")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").map((e) => `${e.className || e.tagName} "${e.textContent.slice(0, 30)}" ${e.scrollWidth}>${e.clientWidth}`);
  return { row, total: num(document.querySelector(".cl-dock__sum")), sum: row.reduce((n, r) => n + r[1], 0), rail: [...document.querySelectorAll(".cl-worn__rail button")].slice(0, 5).map((x) => x.textContent), over };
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
  const shot = async (n) => {
    const f = `${out}.${n}.png`;
    await p.screenshot({ path: f });
    files.push(f);
  };
  const say = async (n) => {
    const r = await p.evaluate(read);
    console.log(n.padEnd(7), JSON.stringify(r));
    if (r.row.length && r.sum !== r.total) bad.push(`${n}: ${r.sum} is not ${r.total}`);
    bad.push(...r.over);
  };
  await say("strips");
  for (let i = 0; i < 2; i++) {
    const q = await (await p.$$(OPEN))[0].boundingBox();
    await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2);
    await p.waitForTimeout(1500);
  }
  await p.waitForTimeout(5200);
  await say("whole");
  const ring = await p.$$(".cl-worn__ring");
  const q = await ring[0].boundingBox();
  await p.touchscreen.tap(q.x + 32, q.y + 32);
  await p.waitForTimeout(900);
  await shot("ear");
  await say("ear");
  await (await p.$$(".cl-worn__rail button:not(.cl-worn__off)"))[2].tap();
  await p.waitForTimeout(1300);
  await say("other");
  /* The page's own piece without other colours has nothing to choose from. */
  if (await p.$(".cl-worn__foot button:nth-of-type(2):not(:disabled)")) {
    await p.tap(".cl-worn__foot button:nth-of-type(2)");
    await p.waitForTimeout(900);
    await shot("neck");
    await say("neck");
  }
  /* The page's own piece without other colours has nothing to choose from. */
  if (await p.$(".cl-worn__foot button:nth-of-type(3):not(:disabled)")) {
    await p.tap(".cl-worn__foot button:nth-of-type(3)");
    await p.waitForTimeout(900);
    await shot("hand");
    await say("hand");
  }
  await p.tap(".cl-worn__foot button:not(:disabled)");
  await p.waitForTimeout(900);
  await p.tap(".cl-worn__off");
  await p.waitForTimeout(170);
  await shot("off-half");
  await p.waitForTimeout(1300);
  await shot("off");
  await say("off");
  await b.close();
  execFileSync("python3", ["r7/row.py", out, ...files], { stdio: "inherit" });
  console.log(bad.length ? bad.slice(0, 8) : "no errors");
};
main();
