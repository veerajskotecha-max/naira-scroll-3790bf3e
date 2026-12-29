/* Does the shop start on every kind of page? BASE=https://127.0.0.1:5853 node startcheck.cjs [w h] [net] ; two pages at a time.
   For each address: how the page stood before the program, when the program took over, that it is the right page, that nothing failed, what the pixel was told. */
const { chromium } = require("playwright"); const { guard } = require("../../study/sp.cjs");
const [w = 390, h = 664] = process.argv.slice(2, 4).map(Number); const net = process.argv[4]; const BASE = process.env.BASE || "https://127.0.0.1:5853";
const PATHS = (process.env.PATHS || "/ /jewellery /jewellery/collections/rings /jewellery/collections/earrings /jewellery/triple-coil-wrap-bangle /jewellery/watch-link-ring /jewellery/fine-tennis-bracelet /products/fine-tennis-bracelet /customize /track-order /faqs /journal /journal/ring-size-guide-india /baguette-bracelet /square-bracelet /gifting /contact /auth /account /inner-circle /exchange-return-policy /nothing-here /jewellery/no-such-piece /products/no-such-piece /jewelry /made-for-you /?utm_source=x&fbclid=abc").split(" ");
(async () => {
  const b = await chromium.launch(); const q = [...PATHS]; let bad = 0;
  const lane = async () => { for (let path; (path = q.shift()); ) {
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900, ignoreHTTPSErrors: true });
    await c.addInitScript(() => { Object.defineProperty(navigator, "webdriver", { get: () => false }); const v = (window.__s = { first: 0, app: 0, load: 0, was: "", say: [] });
      addEventListener("load", () => (v.load = Math.round(performance.now())));
      document.addEventListener("DOMContentLoaded", () => { const root = document.getElementById("root"); const first = root?.firstElementChild; v.was = (document.querySelector("h1")?.textContent || "").slice(0, 40); v.saved = root?.childElementCount || 0;
        const seen = () => { if ((first && !first.isConnected) || (!first && root?.childElementCount)) { v.app ||= Math.round(performance.now()); o.disconnect(); } }; const o = new MutationObserver(seen); if (root) o.observe(root, { childList: true }); seen(); }); });
    const p = await c.newPage(); const errors = []; await guard(p, errors, { cartDelay: 200 });
    if (net) { const cdp = await c.newCDPSession(p); await cdp.send("Network.enable"); const [l, d] = { slow: [150, 1.6e6], good: [70, 9e6] }[net]; await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: l, downloadThroughput: d / 8, uploadThroughput: d / 16 }); }
    try { await p.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 30000 });
      if (process.env.TAP) { await p.waitForTimeout(Number(process.env.TAP)); await p.mouse.move(200, 300); await p.touchscreen?.tap(200, 640).catch(() => {}); }
      const t = Date.now(); while (Date.now() - t < 15000 && !(await p.evaluate(() => window.__s?.app).catch(() => 0))) await p.waitForTimeout(100);
      await p.waitForTimeout(1800);
      const v = await p.evaluate(() => { const s = window.__s; const e = document.querySelector("#root"); return { ...s, at: location.pathname + location.search, h1: (document.querySelector("h1")?.innerText || "").replace(/\s+/g, " ").slice(0, 40), seen: e ? getComputedStyle(e.firstElementChild || e).visibility : "?", high: document.documentElement.scrollHeight, fonts: document.getElementById("nf-fonts")?.media, told: (window.fbq?.queue || []).filter((a) => /track/.test(a[0])).map((a) => a[1]), sonner: document.querySelectorAll("style").length && [...document.querySelectorAll("style")].filter((x) => /data-sonner-toaster/.test(x.textContent)).length }; });
      const wrong = [!v.app && "PROGRAM NEVER TOOK OVER", !v.h1 && "no heading", v.seen !== "visible" && "hidden", errors.length && "errors", v.sonner !== 1 && `notice rules ${v.sonner}x`].filter(Boolean); if (wrong.length) bad++;
      console.log(`${wrong.length ? "WRONG " + wrong.join(", ") + " |" : "ok |"} ${path} -> ${v.at} | "${v.h1}" (saved "${v.was}") | program ${v.app} load ${v.load} | letters ${v.fonts} | told ${v.told}${errors.length ? " | " + JSON.stringify(errors.slice(0, 2)).slice(0, 300) : ""}`);
    } catch (e) { bad++; console.log("STOPPED", path, String(e).slice(0, 200)); } await c.close(); } };
  await Promise.all([lane(), lane()]); await b.close(); console.log(`${PATHS.length - bad} of ${PATHS.length} right at ${w}x${h}${net ? " " + net : ""}`);
})();
