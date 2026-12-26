/* node r6/names.cjs [port] : does every piece's name, size, price and "Remove" fit its row in a bag of three, on the smallest phones */
const { chromium } = require("playwright");
const port = process.argv[2] ?? "4813";
const all = require("../app2/src/colour.json");
const main = async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const [w, h] of [[360, 640], [375, 553], [320, 568], [390, 844]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await c.newPage();
    await p.goto(`http://127.0.0.1:${port}/#petite-bow-studs`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.waitForTimeout(700);
    const press = async (sel) => {
      const el = await p.waitForSelector(sel);
      await el.scrollIntoViewIfNeeded();
      const r = await el.boundingBox();
      await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
      await p.waitForTimeout(1500);
    };
    await press(".cl-buy");
    await press(".cl-bag .cl-ideas button");
    await press(".cl-bag .cl-ideas button");
    const n = await p.$$eval(".cl-block", (e) => e.length);
    const bad = await p.evaluate((all) => {
      const say = document.querySelectorAll(".cl-block__say")[1];
      const box = say.parentElement.getBoundingClientRect();
      const out = [];
      for (const q of all) {
        const [name, metal] = q.name.split(", ");
        const under = metal ? metal[0].toUpperCase() + metal.slice(1) + ", " + (q.size ?? "").replace(/^F/, "f") : q.size;
        say.querySelector("b").textContent = name;
        let s = say.querySelector("small");
        if (!s) { s = document.createElement("small"); say.querySelector("b").after(s); }
        s.textContent = under ?? "";
        s.style.display = under ? "" : "none";
        const top = say.querySelector("b").getBoundingClientRect().top;
        const foot = say.querySelector("button").getBoundingClientRect().bottom;
        const tall = say.querySelector("b").getBoundingClientRect().height > 30 || s.getBoundingClientRect().height > 30;
        if (top < box.top + 2 || foot > box.bottom - 2) out.push(`${name} [${under}] ${Math.round(foot - top)} of ${Math.round(box.height)}${tall ? " wraps" : ""}`);
        else if (tall) out.push(`(wraps but fits: ${name})`);
      }
      return out;
    }, all);
    console.log(`${w}x${h}`, n, "in the bag;", bad.length ? bad.join(" | ") : "all 34 fit");
    await c.close();
  }
  await b.close();
};
main();
