/* node r8/namewide.cjs : how wide every name is in the bag's lettering */
const { chromium } = require("playwright"); const fs = require("fs");
const all = JSON.parse(fs.readFileSync("app2/src/colour.json", "utf8"));
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto("http://127.0.0.1:4813/#navy-baguette-bracelet"); await p.waitForTimeout(1500);
  const r = await p.evaluate((names) => { const s = document.createElement("b"); s.style.cssText = "position:absolute;white-space:nowrap;font:500 15px var(--sans);left:0;top:0"; document.querySelector(".cl").append(s); return names.map((n) => { s.textContent = n; return [n, +s.getBoundingClientRect().width.toFixed(1)]; }).sort((a, b) => b[1] - a[1]); }, all.map((x) => x.name));
  console.log(r.map((x) => x.join(" ")).join("\n")); await b.close(); })();
