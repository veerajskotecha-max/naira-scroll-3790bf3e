/* hands.cjs <out> [port]: keyboard, reduced motion, pincode, back button, computer width. Five pages at once. */
const { chromium } = require("playwright");
const fs = require("fs");
const [out, port = "4811"] = process.argv.slice(2);
const url = `http://127.0.0.1:${port}/`;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const open = async (o, path = "") => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, ...o });
    const p = await c.newPage();
    p.setDefaultTimeout(6000);
    p.on("pageerror", (e) => console.log("ERR", e.message.slice(0, 300)));
    await p.goto(url + path, { waitUntil: "load" });
    await p.waitForTimeout(2600);
    return p;
  };
  const say = [];
  const what = () => {
    const e = document.activeElement;
    if (!e || e === document.body) return "(page)";
    const s = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    const seen = r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    const ring = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 1) || s.boxShadow !== "none";
    return `${(e.getAttribute("aria-label") || e.textContent || e.tagName).replace(/\s+/g, " ").trim().slice(0, 34)}${ring ? "" : " [NO RING]"}${seen ? "" : ` [OFF SCREEN ${Math.round(r.left)},${Math.round(r.top)}]`}`;
  };
  const keyboard = async () => {
    const p = await open({});
    const stops = [];
    for (let i = 0; i < 40; i++) { await p.keyboard.press("Tab"); await p.waitForTimeout(420); stops.push(await p.evaluate(what)); }
    say.push(["KEYBOARD", stops.map((s, i) => `${i + 1} ${s}`).join("\n  ")]);
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await p.waitForTimeout(500);
    await p.locator("[role=radio][aria-checked=true]").focus();
    await p.keyboard.press("ArrowRight"); await p.waitForTimeout(900);
    const colour = await p.evaluate(() => `${location.hash} focus on ${document.activeElement.getAttribute("aria-label") || document.activeElement.textContent}`);
    await p.locator(".cl-head__bag").focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(900);
    const inBag = await p.evaluate(what);
    let left = 0; for (let i = 0; i < 16; i++) { await p.keyboard.press("Tab"); if (!(await p.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest(".cl-bag")))) left++; }
    await p.keyboard.press("Escape"); await p.waitForTimeout(700);
    say.push(["BAG BY KEYS", `arrow: ${colour}; opens on ${inBag}; left the bag ${left} times in 16 tabs; after Escape: bags ${await p.locator(".cl-bag").count()}, focus ${await p.evaluate(what)}`]);
  };
  const still = async () => {
    const p = await open({ reducedMotion: "reduce", hasTouch: true, isMobile: true });
    const r = [];
    for (const y of [0, 0.4, 1.1, 1.4, 1.66, 3]) {
      await p.evaluate((v) => window.scrollTo({ top: v * innerHeight, behavior: "instant" }), y); await p.waitForTimeout(500);
      await p.screenshot({ path: `${out}/still-${String(y).replace(".", "")}.png` });
      r.push(await p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && (a.effect?.getComputedTiming().duration ?? 0) > 50).length));
    }
    say.push(["REDUCED MOTION", `moving things at each stop: ${r.join(", ")}`]);
  };
  const pin = async () => {
    const p = await open({ hasTouch: true, isMobile: true });
    const box = p.locator(".cl-pin input");
    await box.scrollIntoViewIfNeeded();
    const r = [];
    for (const code of ["400001", "110001", "800001", "999999", "12", "ab"]) {
      await box.fill(code); await p.waitForTimeout(500);
      r.push(`${code} → ${(await p.locator(".cl-pin > p").first().innerText()).replace(/\s+/g, " ")} | ${(await p.locator(".cl-post .cl-big").first().innerText()).replace(/\s+/g, " ")}`);
    }
    await p.screenshot({ path: `${out}/pin.png` });
    say.push(["PINCODE", r.join("\n  ")]);
  };
  const back = async () => {
    const p = await open({ hasTouch: true, isMobile: true });
    const tile = p.locator(".cl-ways button").nth(4);
    await tile.scrollIntoViewIfNeeded(); await p.waitForTimeout(700);
    const y = await p.evaluate(() => Math.round(scrollY));
    await tile.tap(); await p.waitForTimeout(1500);
    const there = await p.evaluate(() => `${location.hash} at ${Math.round(scrollY)}`);
    await p.goBack(); await p.waitForTimeout(1500);
    const home = await p.evaluate(() => `${location.hash || "(first)"} at ${Math.round(scrollY)}`);
    await p.screenshot({ path: `${out}/back.png` });
    await p.goForward(); await p.waitForTimeout(1000);
    say.push(["BACK", `left at ${y}; went to ${there}; back to ${home}; forward to ${await p.evaluate(() => `${location.hash} at ${Math.round(scrollY)}`)}`]);
  };
  const desk = async () => {
    const p = await open({ viewport: { width: 1280, height: 800 } });
    await p.screenshot({ path: `${out}/desk-0.png` });
    await p.mouse.move(640, 400); await p.mouse.wheel(0, 1560); await p.waitForTimeout(1200);
    await p.screenshot({ path: `${out}/desk-1.png` });
    await p.mouse.wheel(0, -120); await p.waitForTimeout(700);
    await p.locator(".cl-head__bag").click(); await p.waitForTimeout(1000);
    await p.screenshot({ path: `${out}/desk-2.png` });
    say.push(["COMPUTER", `sideways ${await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)}`]);
  };
  await Promise.all([keyboard, still, pin, back, desk].map((f) => f().catch((e) => say.push([f.name + " FAILED", e.message.split("\n")[0]]))));
  for (const [k, v] of say) console.log(`${k}\n  ${v}`);
  await b.close();
})();
