/* node r7/look.cjs <out.jpg> <w>x<h> <handle> [port] [steps]   one row of pictures of a page */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const [out, size, handle, port = "4813", steps = "first,offer,fit,strips,one,two,bag3,bagfit"] = process.argv.slice(2);
const [W, H] = size.split("x").map(Number);

const main = async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true });
  const p = await c.newPage();
  const bad = [];
  p.on("pageerror", (e) => bad.push(String(e)));
  p.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
  await p.waitForTimeout(2200);
  const files = [];
  const shot = async (n) => {
    const f = `${out}.${n}.png`;
    await p.screenshot({ path: f });
    files.push(f);
  };
  const to = async (y, ms = 1500) => {
    await p.evaluate((k) => window.scrollTo({ top: innerHeight * k, behavior: "instant" }), y);
    await p.waitForTimeout(ms);
  };
  const OPEN = ".cl-slot:not([data-own]) .cl-slide[data-now]:not([data-on]) .cl-take";
  for (const s of steps.split(",")) {
    if (s === "first") await shot(s);
    else if (s === "offer") {
      await p.waitForTimeout(1600);
      await shot(s);
    } else if (s === "fit") {
      if (!(await p.$(".cl-foot .cl-fits"))) continue;
      await p.tap(".cl-foot .cl-fits");
      await p.waitForTimeout(900);
      await shot(s);
      await p.goBack();
      await p.waitForTimeout(700);
      if (await p.$(".cl-fit")) bad.push("the check did not close on Back");
    } else if (s === "strips") {
      await to(1.66);
      await shot(s);
    } else if (s === "one" || s === "two") {
      const all = await p.$$(OPEN);
      if (all[0]) {
        const q = await all[0].boundingBox();
        await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2);
      }
      await p.waitForTimeout(2600);
      await shot(s);
    } else if (s === "bagfit") {
      const f = await p.$(".cl-bag .cl-fits");
      if (!f) {
        bad.push("no check in the bag");
        continue;
      }
      await f.tap();
      await p.waitForTimeout(900);
      await shot(s);
      await p.goBack();
      await p.waitForTimeout(700);
      if (await p.$(".cl-fit")) bad.push("the check over the bag did not close on Back");
      if (!(await p.$(".cl-bag"))) bad.push("the bag closed with it");
    } else if (s.startsWith("bag")) {
      await p.tap(".cl-dock .cl-buy");
      await p.waitForTimeout(2300);
      await shot(s);
    } else if (s === "back") {
      await p.goBack();
      await p.waitForTimeout(800);
    } else if (s === "top") await to(0);
    else if (s.startsWith("y")) {
      await to(Number(s.slice(1)));
      await shot(s);
    } else if (s.startsWith("in:")) {
      await p.evaluate((q) => document.querySelector(q)?.scrollIntoView({ block: "start", behavior: "instant" }), s.slice(3));
      await p.waitForTimeout(1600);
      await shot(s.replace(/\W/g, ""));
    }
  }
  await b.close();
  execFileSync("python3", ["r7/row.py", out, ...files], { stdio: "inherit" });
  console.log(bad.length ? bad.slice(0, 6) : "no errors");
};
main();
