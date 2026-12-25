/* node stuck.cjs <handle> <bag|nobag>   what lies over the first screen after a jump from the end of the page to its top? */
const { chromium } = require("playwright");
const [handle, how = "bag"] = process.argv.slice(2);
const GL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
(async () => {
  const b = await chromium.launch({ args: GL });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const p = await c.newPage();
  p.on("pageerror", (e) => console.log("ERR", e.message.slice(0, 300)));
  p.on("console", (m) => m.type() === "error" && console.log("console:", m.text().slice(0, 200)));
  await p.goto("http://127.0.0.1:4811/#" + handle);
  await p.waitForSelector(".cl-stage[data-awake]");
  await p.waitForTimeout(1800);
  await p.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await p.waitForTimeout(700);
  if (how === "bag") {
    await p.locator(".cl-dock .cl-buy").tap();
    await p.waitForTimeout(1900);
    await p.locator(".cl-bag .cl-x").tap();
    await p.waitForTimeout(700);
  }
  await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await p.waitForTimeout(2000);
  console.log(
    await p.evaluate(() => {
      const say = [];
      for (const e of document.querySelectorAll("body *")) {
        const r = e.getBoundingClientRect();
        const s = getComputedStyle(e);
        if (s.visibility === "hidden" || s.display === "none" || +s.opacity === 0) continue;
        if (r.width < 300 || r.height < 200 || r.top > 500 || r.bottom < 300) continue;
        say.push([e.tagName, e.className?.toString?.().slice(0, 60), Object.entries(e.dataset).map(([k, v]) => k + "=" + v).join(","), Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), "z" + s.zIndex, s.clipPath.slice(0, 90), (e.getAttribute("style") || "").slice(0, 140)].join(" | "));
      }
      return say.join("\n");
    }),
  );
  await b.close();
})();
