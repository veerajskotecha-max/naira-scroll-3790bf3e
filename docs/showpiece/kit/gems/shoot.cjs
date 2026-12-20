const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const file = process.argv[2] || 'sheet.html';
  const out = process.argv[3] || 'sheet';
  const b = await chromium.launch();
  for (const dpr of (process.argv[4] || '3').split(',').map(Number)) {
    const ctx = await b.newContext({ viewport: { width: Number(process.argv[5] || 808), height: 900 }, deviceScaleFactor: dpr });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('file://' + path.resolve(__dirname, file));
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(__dirname, `${out}@${dpr}x.png`), fullPage: true });
    console.log(out, dpr, JSON.stringify(errors));
    await ctx.close();
  }
  await b.close();
})();
