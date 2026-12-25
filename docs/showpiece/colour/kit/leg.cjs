/* node leg.cjs <rounds> <handle> <port[:css]>...   only the first stretch, where the stone grows: frames under a thumb on a phone slowed four times, the builds taken in turn.
   Extra styles can be tried on a build without building it: 4813:<name of a rule below>. */
const { chromium } = require("playwright");
const [rounds, handle, ...builds] = process.argv.slice(2);
const TRY = {
  noglint: ".cl-glint{display:none!important}",
  nofilter: ".cl-glint img{filter:none!important}",
  nocut: ".cl-cut{display:none!important}",
  neither: ".cl-glint,.cl-cut{display:none!important}",
};
(async () => {
  const b = await chromium.launch({ args: process.env.GEM ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [] });
  const got = Object.fromEntries(builds.map((k) => [k, []]));
  for (let r = 0; r < +rounds; r++)
    for (const k of builds) {
      const [port, rule] = k.split(":");
      const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
      const p = await c.newPage();
      p.on("pageerror", (e) => console.log("ERR", e.message.slice(0, 200)));
      await p.goto(`http://127.0.0.1:${port}/#${handle}`, { waitUntil: "load" });
      if (rule) await p.addStyleTag({ content: TRY[rule] });
      await p.waitForTimeout(3000);
      const cdp = await c.newCDPSession(p);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await p.evaluate(() => {
        window.__f = [];
        let last = performance.now();
        const t = (n) => (window.__f.push(n - last), (last = n), requestAnimationFrame(t));
        requestAnimationFrame(t);
      });
      await p.waitForTimeout(300);
      const a = await p.evaluate(() => window.__f.length);
      const touch = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y === null ? [] : [{ x: 200, y }] });
      for (let i = 0; i < 2; i++) {
        await touch("touchStart", 660);
        for (let s = 1; s <= 34; s++) {
          await touch("touchMove", 660 - (422 * s) / 34);
          await p.waitForTimeout(12);
        }
        await touch("touchEnd", null);
        await p.waitForTimeout(160);
      }
      const f = await p.evaluate((a) => window.__f.slice(a), a);
      got[k].push(...f);
      await c.close();
    }
  for (const [k, f] of Object.entries(got)) {
    const s = [...f].sort((x, y) => x - y);
    const at = (q) => s[Math.min(s.length - 1, Math.floor(s.length * q))].toFixed(0);
    console.log(k.padEnd(16), `${s.length} frames, middle ${at(0.5)} ms, slowest quarter ${at(0.75)} ms, slowest tenth ${at(0.9)} ms, worst ${at(1)} ms, over 34 ms: ${((100 * f.filter((x) => x > 34).length) / f.length).toFixed(0)}%`);
  }
  await b.close();
})();
