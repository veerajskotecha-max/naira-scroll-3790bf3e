/* node r6/bagmore.cjs <out.jpg> <w>x<h> [calm|move] [port] : a second piece for her ear in the bag, one of the two taken out, the band of the chain tapped, everything taken out. Does she always wear what is in the bag, and does every sum add up? */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const [out, size, mode = "move", port = "4813"] = process.argv.slice(2);
const [w, h] = size.split("x").map(Number);

const main = async () => {
  const b = await chromium.launch();
  const c = await b.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1.5,
    hasTouch: true,
    isMobile: true,
    reducedMotion: mode === "calm" ? "reduce" : "no-preference",
  });
  const p = await c.newPage();
  const bad = [];
  p.on("pageerror", (e) => bad.push(e.message));
  p.on("console", (m) => m.type() === "error" && bad.push(m.text()));
  const dir = out.replace(/\.jpg$/, "");
  fs.mkdirSync(dir, { recursive: true });
  let n = 0;

  const say = async (what) => {
    const s = await p.evaluate(() => {
      const bag = document.querySelector(".cl-bag");
      if (!bag) return null;
      const short = (t) => t.replace(/\s+/g, " ").trim().slice(0, 64);
      const rows = [...bag.querySelectorAll(".cl-stack > *")].map((r) => short(r.innerText)).filter(Boolean);
      const she = bag.querySelector(".cl-portrait");
      const pics = she ? [...she.querySelectorAll("img")].map((i) => i.src.split("/").pop().slice(0, 34)) : [];
      return { rows, she: !!she, pics, foot: short(bag.innerText.slice(bag.innerText.lastIndexOf("Total"))), y: bag.querySelector(".cl-bag__scroll")?.scrollTop | 0 };
    });
    n += 1;
    console.log(n, what, JSON.stringify(s));
    await p.screenshot({ path: `${dir}/${String(n).padStart(2, "0")}.jpg`, type: "jpeg", quality: 85 });
  };

  await p.goto(`http://127.0.0.1:${port}/#navy-baguette-bracelet`);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(900);
  await p.evaluate(() => scrollTo({ top: 1.66 * innerHeight, behavior: "instant" }));
  await p.waitForTimeout(1200);
  for (let k = 0; k < 2; k++) {
    const el = (await p.$$(".cl-slide[data-now]:not([data-on]) .cl-take"))[0];
    const r = await el.boundingBox();
    await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
    await p.waitForTimeout(1500);
  }
  await p.tap(".cl-buy");
  await p.waitForTimeout(2200);
  await say("three in the bag");

  const band = await p.$(".cl-gift__more");
  if (band) {
    await band.tap();
    await p.waitForTimeout(900);
    await say("band of the chain tapped");
  } else console.log("no button on the band at this height");

  /* A second pair of earrings: from the pieces the bag itself offers. */
  await p.evaluate(() => document.querySelector(".cl-bag__scroll").scrollTo(0, 9999));
  await p.waitForTimeout(500);
  const names = await p.evaluate(() => [...document.querySelectorAll(".cl-ideas li")].map((l) => l.innerText.replace(/\s+/g, " ").slice(0, 40)));
  console.log("offered:", names.join(" | "));
  const i = Math.max(0, names.findIndex((t) => /Hoops|Huggies|Studs|Drops/.test(t)));
  const tile = (await p.$$(".cl-ideas li button"))[i];
  if (tile) {
    await tile.scrollIntoViewIfNeeded();
    await tile.tap();
    await p.waitForTimeout(1800);
  }
  await say("one more from the bag's own row: " + names[i]);
  await p.evaluate(() => document.querySelector(".cl-bag__scroll").scrollTo(0, 0));

  const takeOut = async (what) => {
    const found = [];
    for (const e of await p.$$(".cl-stack button")) if (/Remove/.test((await e.textContent()) || (await e.getAttribute("aria-label")) || "")) found.push(e);
    if (!found.length) return console.log("nothing to take out");
    await found[0].scrollIntoViewIfNeeded();
    await found[0].tap();
    await p.waitForTimeout(1700);
    await say(what);
  };
  await takeOut("first row taken out");
  await takeOut("and the next");
  await takeOut("and the next");
  await takeOut("and the last");

  execFileSync("python3", ["grid20.py", dir, String(Math.min(n, 9)), "0.62", out]);
  console.log(bad.length ? "BAD " + [...new Set(bad)].slice(0, 4).join(" | ") : "no errors");
  await b.close();
};

main().catch((e) => {
  console.log(e.message);
  process.exit(1);
});
