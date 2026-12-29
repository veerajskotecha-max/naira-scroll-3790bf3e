/* The first screen of some addresses at one size; with FULL=<css selector> that part instead. AT=4864 node shotsat.cjs <w> <h> <out> <path>… */
const { start } = require("./lib.cjs"); const fs = require("fs");
const [w, h, out, ...paths] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const { page: p, go, close, errors } = await start(+w, +h, {});
  for (const a of paths) {
    await go(a); await p.waitForTimeout(1500);
    const n = a.replace(/^\/+/, "").replace(/\W+/g, "-") || "home";
    if (process.env.FULL) {
      const e = p.locator(process.env.FULL).first();
      if (await e.count()) { await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(1200); await e.screenshot({ path: `${out}/${n}-${w}.png` }); } else console.log(a, "has no", process.env.FULL);
    } else await p.screenshot({ path: `${out}/${n}-${w}.png` });
  }
  console.log(errors.length ? errors : "no errors"); await close();
})();
