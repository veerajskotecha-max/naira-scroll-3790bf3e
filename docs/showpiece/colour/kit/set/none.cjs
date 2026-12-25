/* node set/none.cjs : which sets cannot be drawn, at the sizes of real phones */
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [w, h] of [[390, 650], [360, 456], [375, 480], [412, 700], [320, 380], [1200, 560]]) {
    await p.goto(`http://127.0.0.1:4820/set.html?w=${w}&h=${h}&foot=46&all=1&list=1`, { waitUntil: "load" });
    await p.waitForSelector(".b");
    const all = await p.evaluate(() => [...document.querySelectorAll(".b i")].map((i) => i.textContent));
    const none = all.filter((t) => t.includes("NONE")); const ms = all.map((t) => +t.match(/([\d.]+)ms/)[1]);
    const by = {}; none.forEach((t) => { const [n, a] = t.split(" "); by[n + " " + a] = (by[n + " " + a] ?? 0) + 1; });
    console.log(w, h, "sets", all.length, "none", none.length, "slowest", Math.max(...ms.slice(20)), "ms, mean", (ms.reduce((a, b) => a + b) / ms.length).toFixed(2), by);
  }
  await b.close();
})();
