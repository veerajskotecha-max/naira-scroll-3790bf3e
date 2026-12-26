/* node nine.cjs [port]   the engineer's list from the second round, tried with a thumb: each one says yes or NO */
const { chromium } = require("playwright");
const port = process.argv[2] || "4811";
const GL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
const said = [];
const say = (what, ok, more = "") => said.push(`${ok ? "yes" : "NO "}  ${what}${more ? `  (${more})` : ""}`);

(async () => {
  const b = await chromium.launch({ args: GL });
  const open = async (hash = "", o = {}) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, ...o });
    const p = await c.newPage();
    p.setDefaultTimeout(7000);
    p.on("pageerror", (e) => said.push(`NO   an error on the page: ${e.message.slice(0, 200)}`));
    await p.goto(`http://127.0.0.1:${port}/${hash}`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.waitForTimeout(2300);
    return p;
  };
  const to = async (p, screens) => {
    await p.evaluate((v) => window.scrollTo({ top: v * innerHeight, behavior: "instant" }), screens);
    await p.waitForTimeout(900);
  };
  const first = (p) => p.evaluate(() => {
    const r = document.querySelector(".cl-slot:not([data-own]) [data-now] .cl-take").getBoundingClientRect();
    return [r.x + r.width * 0.45, r.y + r.height * 0.35];
  });
  const picked = (p) => p.evaluate(() => document.querySelectorAll(".cl-slot:not([data-own]) .cl-slide[data-on]").length);

  const strips = async () => {
    const p = await open();
    await to(p, 1.66);
    await p.touchscreen.tap(...(await first(p)));
    await p.waitForTimeout(700);
    const one = await picked(p);
    const tile = p.locator(".cl-ways button").nth(3);
    await tile.scrollIntoViewIfNeeded();
    await p.waitForTimeout(500);
    await tile.tap();
    await p.waitForTimeout(1500);
    const y = await p.evaluate(() => Math.round(scrollY));
    say("the next page opens at its top", y === 0, `at ${y}`);
    const hash = await p.evaluate(() => location.hash);
    await to(p, 1.66);
    const clean = await picked(p);
    await p.touchscreen.tap(...(await first(p)));
    await p.waitForTimeout(700);
    const two = await picked(p);
    say("strips can be picked on the next page too", one === 1 && clean === 0 && two === 1, `${one}, then ${clean} and ${two} on ${hash}`);
    await p.goBack();
    await p.waitForTimeout(1200);
    await to(p, 1.66);
    await p.touchscreen.tap(...(await first(p)));
    await p.waitForTimeout(700);
    say("and after Back", (await picked(p)) === 1, String(await picked(p)));
    await p.context().close();
  };

  const bag = async () => {
    const p = await open();
    await p.tap(".cl-dock .cl-buy");
    await p.waitForTimeout(120);
    const box = await p.evaluate(() => {
      const r = document.querySelector(".cl-ideas li button")?.getBoundingClientRect();
      return r && [r.x + r.width / 2, r.y + r.height / 2];
    });
    /* The second tap of a double tap. */
    await p.touchscreen.tap(195 + 70, 844 - 40);
    if (box) await p.touchscreen.tap(...box);
    await p.waitForTimeout(1200);
    const many = await p.locator(".cl-block").count();
    const asked = await p.locator(".cl-sum__note").count();
    say("a double tap puts one piece in the bag and no more", many === 1 && asked === 0, `${many} in the bag, checkout asked ${asked}`);
    /* A change right after opening must leave the bag able to scroll. */
    await p.tap(".cl-bag .cl-x");
    await p.waitForTimeout(700);
    await to(p, 1.66);
    await p.touchscreen.tap(...(await first(p)));
    await p.waitForTimeout(600);
    await p.tap(".cl-dock .cl-buy");
    await p.waitForTimeout(930);
    await p.locator(".cl-ideas li button").first().tap();
    await p.waitForTimeout(1900);
    const state = await p.evaluate(() => {
      const s = document.querySelector(".cl-bag__scroll");
      s.scrollTo(0, 200);
      return [document.querySelector(".cl-bag").dataset.moving === undefined, getComputedStyle(s).overflowY, Math.round(s.scrollTop), document.querySelectorAll(".cl-block").length];
    });
    say("the bag still scrolls after a quick change", state[0] && state[1] === "auto" && state[2] > 0, state.join(", "));
    /* Taking pieces out again, one after the other. */
    for (let i = state[3]; i > 0; i--) {
      await p.locator(".cl-block__say .cl-out").first().tap();
      await p.waitForTimeout(700);
    }
    say("pieces can be taken out again", (await p.locator(".cl-block").count()) === 0 && (await p.locator(".cl-empty").count()) === 1);
    await p.goBack();
    await p.waitForTimeout(700);
    say("Back closes the bag and stays on the page", (await p.locator(".cl-bag").count()) === 0 && (await p.locator(".cl-stage").count()) === 1);
    await p.context().close();
  };

  const menu = async () => {
    const p = await open();
    await p.tap(".cl-head__btn");
    await p.waitForTimeout(700);
    const open1 = await p.locator(".trial-list").count();
    await p.goBack();
    await p.waitForTimeout(600);
    say("Back closes the menu", open1 === 1 && (await p.locator(".trial-list").count()) === 0 && (await p.locator(".cl-stage").count()) === 1);
    await p.tap(".cl-head__btn");
    await p.waitForTimeout(700);
    await p.locator(".trial-list li button").nth(6).tap();
    await p.waitForTimeout(1700);
    const there = await p.evaluate(() => [location.hash, document.querySelectorAll(".trial-list,.cl-over").length]);
    await p.goBack();
    await p.waitForTimeout(1300);
    const home = await p.evaluate(() => [location.hash || "(first)", document.querySelectorAll(".trial-list").length]);
    say("a piece from the menu opens, and one Back returns", there[0] === "#heart-solitaire-huggies" && there[1] === 0 && home[0] !== there[0] && home[1] === 0, `${there} then ${home}`);
    await p.context().close();
  };

  const colours = async () => {
    const p = await open();
    const cdp = await p.context().newCDPSession(p);
    const mids = await p.evaluate(() => [...document.querySelectorAll(".cl-stone")].map((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }));
    const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y }] });
    await touch("touchStart", ...mids[0]);
    let bare = 0;
    for (let k = 0; k <= 40; k++) {
      const at = (k / 40) * (mids.length - 1);
      const i = Math.min(mids.length - 2, Math.floor(at));
      await touch("touchMove", mids[i][0] + (mids[i + 1][0] - mids[i][0]) * (at - i), mids[0][1]);
      bare += await p.evaluate(() => {
        const first = document.querySelector(".cl-sheet");
        const s = getComputedStyle(first);
        return Number(s.clipPath !== "none" && first.getAnimations().length > 0);
      });
    }
    await touch("touchEnd");
    await p.waitForTimeout(1500);
    const end = await p.evaluate(() => [location.hash, document.querySelectorAll(".cl-sheet").length, document.querySelectorAll(".cl-rim").length]);
    say("a thumb along the stones never leaves a hole", bare === 0 && end[1] === 1 && end[2] === 0, `${bare} bare moments, ends on ${end}`);
    await p.context().close();
  };

  const photos = async () => {
    const p = await open();
    const cdp = await p.context().newCDPSession(p);
    await p.touchscreen.tap(230, 380);
    await p.waitForTimeout(900);
    const look = () => p.evaluate(() => {
      const u = document.querySelector(".cl-view ul");
      const at = Math.round(u.scrollLeft / u.clientWidth);
      const li = u.children[at];
      const r = li.querySelector("img").getBoundingClientRect();
      return { at, near: li.hasAttribute("data-near"), x: Math.round(li.scrollLeft), y: Math.round(li.scrollTop), wide: Math.round(r.width), high: Math.round(r.height), say: document.querySelector(".cl-view__at").innerText.replace(/\s+/g, " ").trim() };
    });
    const a = await look();
    say("a photograph opens, its jewel as large as the screen allows", !a.near && a.wide >= 390, JSON.stringify(a));
    await p.touchscreen.tap(200, 420);
    await p.waitForTimeout(800);
    const full = await look();
    say("a tap goes nearer", full.near && full.wide > a.wide * 1.5, JSON.stringify(full));
    const pull = async (dx, dy, n = 14) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 200, y: 400 }] });
      for (let k = 1; k <= n; k++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 200 + (dx * k) / n, y: 400 + (dy * k) / n }] });
        await p.waitForTimeout(12);
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await p.waitForTimeout(1000);
    };
    await pull(-110, 4);
    const c = await look();
    say("near, the thumb moves it and it stays the same photograph", c.at === full.at && c.near && Math.abs(c.x - full.x) > 60, `${full.x},${full.y} to ${c.x},${c.y}`);
    await p.touchscreen.tap(200, 420);
    await p.waitForTimeout(700);
    const d = await look();
    say("another tap steps back", !d.near && d.wide === a.wide, JSON.stringify(d));
    await pull(d.at > 0 ? 230 : -230, 3);
    const f = await look();
    say("a swipe goes to the next photograph", Math.abs(f.at - d.at) === 1, `${d.say} to ${f.say}`);
    await pull(3, 60);
    say("a short pull lets it fall back", (await p.locator(".cl-view").count()) === 1 && (await p.evaluate(() => document.querySelector(".cl-view").style.transform)) === "");
    await pull(3, 190);
    say("a pull downwards puts it away", (await p.locator(".cl-view").count()) === 0);
    await p.touchscreen.tap(230, 380);
    await p.waitForTimeout(900);
    const again = await p.locator(".cl-view").count();
    await p.goBack();
    await p.waitForTimeout(700);
    say("Back closes the photographs and stays on the page", again === 1 && (await p.locator(".cl-view").count()) === 0 && (await p.locator(".cl-stage").count()) === 1);
    await p.context().close();
  };

  const stone = async () => {
    const p = await open();
    await to(p, 0.5);
    const drawn = await p.evaluate(() => getComputedStyle(document.querySelector(".cl-gem")).visibility);
    say("the stone is drawn", drawn === "visible", drawn);
    /* The phone takes the graphics chip away in the middle. */
    await p.evaluate(() => document.querySelector(".cl-gem").getContext("webgl").getExtension("WEBGL_lose_context").loseContext());
    await p.waitForTimeout(500);
    const after = await p.evaluate(() => [getComputedStyle(document.querySelector(".cl-gem")).visibility, getComputedStyle(document.querySelector(".cl-her")).visibility]);
    say("without it the plain cut takes over", after[0] === "hidden" && after[1] === "visible", after.join(", "));
    await p.context().close();
  };

  await Promise.all([strips, bag, menu].map((f) => f().catch((e) => said.push(`NO   ${f.name} stopped: ${e.message.split("\n")[0]}`))));
  await Promise.all([colours, photos, stone].map((f) => f().catch((e) => said.push(`NO   ${f.name} stopped: ${e.message.split("\n")[0]}`))));
  await b.close();
  console.log(said.join("\n"));
})();
