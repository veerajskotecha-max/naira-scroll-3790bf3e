/* node dockfit.cjs   how much room is left between the price and the button, with nothing, one, two and three pieces in the bag, on phones of six widths */
const { chromium } = require("playwright");
const URL = process.env.URL || "http://127.0.0.1:4811/";
(async () => {
  const b = await chromium.launch();
  const say = [];
  const q = [360, 375, 390, 393, 412, 430];
  const work = async () => {
    while (q.length) {
      const w = q.shift();
      const c = await b.newContext({ viewport: { width: w, height: 760 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
      const p = await c.newPage();
      p.on("pageerror", (e) => say.push("ERR " + e.message));
      const room = async (what) =>
        say.push(
          `${w} ${what.padEnd(30)} ${await p.evaluate(() => {
            const d = document.querySelector(".cl-dock");
            const s = d.querySelector(".cl-dock__sum > span");
            const last = s.lastElementChild.getBoundingClientRect();
            const small = d.querySelector(".cl-dock__sum small");
            const buy = d.querySelector(".cl-buy").getBoundingClientRect();
            return `gap ${(buy.left - last.right).toFixed(0)}px  button ${buy.width.toFixed(0)}  "${s.innerText.replace(/\s+/g, " ")}" "${small.innerText}"${small.scrollWidth > small.clientWidth ? " CUT" : ""}`;
          })}`,
        );
      const go = async (h) => {
        await p.evaluate((x) => { location.hash = x; }, h);
        await p.waitForTimeout(900);
      };
      await p.goto(`${URL}#pearl-legacy-necklace`);
      await p.waitForSelector(".cl-stage[data-awake]");
      await p.waitForTimeout(500);
      await room("pearl, empty bag");
      await p.tap(".cl-buy");
      for (const k of [1, 2, 3]) {
        await p.waitForTimeout(900);
        await p.tap(".cl-bag .cl-x");
        await p.waitForTimeout(600);
        await room(`${k} in the bag`);
        await go("two-tone-heart-snake-chain");
        await room(`${k}, on another page`);
        await go("pearl-legacy-necklace");
        if (k < 3) {
          await p.tap(".cl-mini");
          await p.waitForTimeout(700);
          await (await p.$(".cl-ideas li button")).tap();
        }
      }
      await c.close();
    }
  };
  await Promise.all([work(), work(), work()]);
  await b.close();
  console.log(say.sort().join("\n"));
})().catch((e) => (console.log("FAILED", e.message.slice(0, 500)), process.exit(1)));
