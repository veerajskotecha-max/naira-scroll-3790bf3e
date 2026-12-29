/* The try-on photograph alone, close up (and the whole look with ALSO=1), on many pages. AT=4864 node trymany.cjs <w> <h> <out> <handle>… */
const { start } = require("./lib.cjs"); const fs = require("fs");
const [w, h, out, ...names] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const { page: p, go, close, errors } = await start(+w, +h, {});
  for (const n of names) {
    await go(`/jewellery/${n}`); await p.waitForTimeout(500);
    const tall = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < tall; y += 700) { if (await p.locator(".ca-try__see").count()) break; await p.evaluate((t) => scrollTo({ top: t, behavior: "instant" }), y); await p.waitForTimeout(120); }
    const box = p.locator(".ca-try__see").first();
    if (!(await box.count())) { console.log(n, "no try-on"); continue; }
    const pic = box.locator("xpath=..");
    await pic.scrollIntoViewIfNeeded(); await p.waitForTimeout(700);
    if (process.env.ALSO) await pic.screenshot({ path: `${out}/${n}-whole.png` });
    const b = p.locator(".ca-try__see").getByText("Close up", { exact: true }).first();
    if (await b.count()) { await b.click(); await p.waitForTimeout(1300); }
    await pic.screenshot({ path: `${out}/${n}-near.png` });
  }
  console.log(errors.length ? errors : "no errors"); await close();
})();
