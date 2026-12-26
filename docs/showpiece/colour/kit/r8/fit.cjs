/* node -r ./r7/swift.cjs r8/fit.cjs <out.jpg> <w>x<h> <handle> [port]
   The wrist check: open, one row tapped, another, the size line afterwards on the page and in the bag; and the bag with two and three pieces. */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, size, handle, port = "4813"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);
const OPEN = ".cl-slot:not([data-own]) .cl-slide[data-now]:not([data-on]) .cl-take";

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
  const shot = async (n) => {
    const f = `${out}.${n}.png`;
    await p.screenshot({ path: f });
    files.push(f);
  };
  const line = (q) => p.evaluate((s) => document.querySelector(s)?.textContent, q);
  const sheet = () => p.evaluate(() => { const s = document.querySelector(".cl-fit__sheet"); return `${s.scrollHeight}/${s.clientHeight}`; });
  await p.tap(".cl-foot .cl-fits");
  await p.waitForTimeout(800);
  await shot("ask");
  console.log("sheet", await sheet());
  const rows = await p.$$(".cl-fit .cl-wrap__ask");
  await rows[0].tap();
  await p.waitForTimeout(700);
  await shot("over");
  console.log("sheet", await sheet(), await line(".cl-fit .cl-wrap__so p, .cl-fit .cl-wrap__so button"));
  await rows[1].tap();
  await p.waitForTimeout(700);
  await shot("just");
  console.log("sheet", await sheet(), await line(".cl-fit .cl-wrap__so p"));
  await p.goBack();
  await p.waitForTimeout(700);
  if (await p.$(".cl-fit")) bad.push("the check did not close on Back");
  console.log("page:", await line(".cl-foot .cl-fits"));
  await p.evaluate(() => window.scrollTo({ top: innerHeight * 1.66, behavior: "instant" }));
  await p.waitForTimeout(1500);
  const next = async () => {
    const q = await (await p.$$(OPEN))[0].boundingBox();
    await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2);
    await p.waitForTimeout(1500);
  };
  const bag = async (n) => {
    await p.tap(".cl-dock .cl-buy");
    await p.waitForTimeout(2300);
    await shot(n);
    const r = await p.evaluate(() => {
      const foot = document.querySelector(".cl-sum")?.getBoundingClientRect();
      const card = document.querySelector(".cl-ideas li")?.getBoundingClientRect();
      const head = document.querySelector(".cl-next h3")?.getBoundingClientRect();
      const high = [...document.querySelectorAll(".cl-block")].map((x) => x.offsetHeight);
      const full = [...document.querySelectorAll(".cl-block__say")].map((x) => [...x.children].reduce((n, e) => n + e.offsetHeight + parseFloat(getComputedStyle(e).marginTop), 0));
      return { rows: high, text: full, "card ends over the foot by": Math.round(foot.top - card.bottom), "heading by": Math.round(foot.top - head.bottom), foot: foot.height };
    });
    console.log(n, JSON.stringify(r), await line(".cl-bag .cl-fits"));
  };
  await next();
  await bag("two");
  const add = await (await p.$$(".cl-bag .cl-ideas button"))[0];
  await add.tap();
  await p.waitForTimeout(1900);
  await shot("three");
  const r = await p.evaluate(() => {
    const foot = document.querySelector(".cl-sum").getBoundingClientRect();
    const card = document.querySelector(".cl-ideas li")?.getBoundingClientRect();
    const head = document.querySelector(".cl-next h3")?.getBoundingClientRect();
    const full = [...document.querySelectorAll(".cl-block__say")].map((x) => [...x.children].reduce((n, e) => n + e.offsetHeight + parseFloat(getComputedStyle(e).marginTop), 0));
    return { rows: [...document.querySelectorAll(".cl-block")].map((x) => x.offsetHeight), text: full, gift: document.querySelector(".cl-gift")?.offsetHeight, "card ends over the foot by": card && Math.round(foot.top - card.bottom), "heading by": head && Math.round(foot.top - head.bottom) };
  });
  console.log("three", JSON.stringify(r));
  await b.close();
  execFileSync("python3", ["r7/row.py", out, ...files], { stdio: "inherit" });
  console.log(bad.length ? bad.slice(0, 8) : "no errors");
};
main();
