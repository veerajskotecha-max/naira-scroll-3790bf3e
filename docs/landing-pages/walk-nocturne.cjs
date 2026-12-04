/* The Bold Nocturne set page, walked in a real browser. node walk.cjs <base> <tag>
   Reads are real (Storefront listings, Shopify's CDN). NOTHING is written: every Storefront
   mutation is refused before it leaves, reporting hosts are aborted, no Add / Buy / checkout /
   WhatsApp control is ever pressed. Bag states are seeded in localStorage only. */
const { chromium } = require("playwright");
const path = require("node:path");
const fs = require("node:fs");
const BASE = process.argv[2] || "http://127.0.0.1:5193";
const TAG = process.argv[3] || "walk";
const OUT = path.join(__dirname, "shots", TAG);
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VP = {
  small: { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  laptop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
};
const SET = ["bold-nocturne-drops", "bold-nocturne-bracelet", "bold-nocturne-chain"];
const fails = []; const notes = [];
const ok = (cond, what) => { if (!cond) fails.push(what); return cond; };
let refused = 0, aborted = 0;

(async () => {
  const browser = await chromium.launch({ args: ["--disable-blink-features=AutomationControlled"] });
  const open = async (vp, url, { seed, tamper, delay, wait = 3200 } = {}) => {
    const context = await browser.newContext({ ...VP[vp] });
    await context.route("**/*", async (route) => {
      const req = route.request(); const u = req.url();
      const local = /^https?:\/\/127\.0\.0\.1/.test(u);
      if (!local && /(facebook\.(net|com)|fbcdn|clarity\.ms|googletagmanager|google-analytics|doubleclick|pickrr|fastrr|shiprocket|wigzo|cloudflareinsights|wa\.me|whatsapp|tinybird|analytics)/.test(u)) { aborted++; return route.abort(); }
      if (/\/functions\/v1\//.test(u)) { aborted++; return route.abort(); }
      if (req.method() !== "GET" && /supabase\.co\/rest/.test(u)) { aborted++; return route.abort(); }
      if (req.method() === "POST" && /graphql/.test(u) && /mutation/.test(req.postData() || "")) { refused++; return route.abort(); }
      if (req.method() === "POST" && /graphql/.test(u)) {
        if (delay) await sleep(delay);
        if (tamper) {
          const res = await route.fetch();
          const json = await res.json();
          const change = (p) => {
            if (!p || !tamper[p.handle]) return p;
            if (tamper[p.handle] === "gone") return null;
            p.availableForSale = false;
            for (const e of p.variants?.edges || []) e.node.availableForSale = false;
            return p;
          };
          if (json.data && "product" in json.data) json.data.product = change(json.data.product);
          if (json.data?.products?.edges) json.data.products.edges = json.data.products.edges.filter((e) => (e.node = change(e.node)));
          return route.fulfill({ response: res, json });
        }
      }
      return route.continue();
    });
    await context.addInitScript(([data]) => {
      try {
        if (data) localStorage.setItem("naira-shopify-cart", JSON.stringify(data));
        localStorage.setItem("naira-promo-popup-seen", "1");
      } catch {}
    }, [seed || null]);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push("pageerror: " + String(e).slice(0, 260)));
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR|ERR_FAILED|ERR_ABORTED|favicon|fetchPriority/.test(m.text())) errors.push("console: " + m.text().slice(0, 260)); });
    await page.goto(BASE + url, { waitUntil: "load" });
    await page.waitForSelector("main h1", { timeout: 30000 });
    if (wait) { await page.evaluate(() => document.fonts.ready); await sleep(wait); }
    return { page, context, errors };
  };
  const read = (page) => page.evaluate(() => {
    const t = (el) => (el?.textContent || "").replace(/\s+/g, " ").trim();
    const cards = [...document.querySelectorAll("main article.jewel-shop-card")];
    const small = [...document.querySelectorAll("main button, main a")].filter((el) => {
      const b = el.getBoundingClientRect(); if (!b.width || getComputedStyle(el).visibility === "hidden") return false;
      if (el.closest("h3")) return false; // the card name link, a second way to the same page
      return b.height < 44 || b.width < 44;
    }).map((el) => `${t(el).slice(0, 30)} ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`);
    return {
      cards: cards.map((c) => ({ name: t(c.querySelector("h3")), sold: /SOLD OUT/.test(t(c)), btn: t(c.querySelector("button:last-of-type, a:last-of-type")), disabled: [...c.querySelectorAll("button")].pop()?.disabled })),
      handles: cards.map((c) => c.querySelector("a")?.getAttribute("href")),
      pressed: [...document.querySelectorAll('[aria-label="Show"] button')].filter((b) => b.getAttribute("aria-pressed") === "true").map(t),
      switchBtns: [...document.querySelectorAll('[aria-label="Show"] button')].map((b) => { const r = b.getBoundingClientRect(); return `${t(b)} ${Math.round(r.width)}x${Math.round(r.height)}@${Math.round(r.left)}`; }),
      pills: [...document.querySelectorAll("main button[aria-pressed]")].filter((b) => !b.closest('[aria-label="Show"]')).map(t).filter((x) => /^(ALL|RINGS|BRACELETS|EARRINGS|NECKLACES)$/.test(x)),
      total: t([...document.querySelectorAll("main p")].find((p) => /ALL THREE IN ONE BAG/.test(t(p)))?.parentElement),
      url: location.pathname + location.search, historyLength: history.length,
      overflowX: document.documentElement.scrollWidth - innerWidth,
      h1s: document.querySelectorAll("h1").length, h1: t(document.querySelector("h1")),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"), robots: document.querySelector('meta[name="robots"]')?.getAttribute("content"),
      title: document.title, small,
    };
  });
  const shot = (page, name, opts = {}) => page.screenshot({ path: path.join(OUT, `${name}.png`), ...opts });
  const clickView = async (page, label) => { await page.locator('[aria-label="Show"] button', { hasText: label }).click(); await sleep(2500); };

  for (const vp of ["small", "phone", "laptop"]) {
    const { page, context, errors } = await open(vp, "/bold-nocturne-set?utm_source=meta&utm_campaign=wear-both&fbclid=abc");
    let r = await read(page);
    notes.push(`[${vp}] set: ${JSON.stringify({ cards: r.cards.map((c) => `${c.name}${c.sold ? " (sold)" : ""}`), pressed: r.pressed, switch: r.switchBtns, total: r.total, h1s: r.h1s, canonical: r.canonical, robots: r.robots, title: r.title, small: r.small })}`);
    ok(r.cards.length === 3, `${vp}: set view has ${r.cards.length} cards`);
    ok(r.h1s === 1 && r.h1 === "The Bold Nocturne Set", `${vp}: h1 ${r.h1s} ${r.h1}`);
    ok(r.canonical === "https://nairaflore.com/bold-nocturne-set", `${vp}: canonical ${r.canonical}`);
    ok(!/noindex/.test(r.robots || ""), `${vp}: robots ${r.robots}`);
    ok(r.overflowX <= 0, `${vp}: set view scrolls sideways by ${r.overflowX}`);
    ok(r.small.length === 0, `${vp}: small targets in set: ${r.small.join(", ")}`);
    ok(/₹4,697/.test(r.total) && /₹3,758/.test(r.total), `${vp}: total ${r.total}`);
    ok(r.pills.length === 0, `${vp}: set view shows pills`);
    const hist = r.historyLength;
    await shot(page, `${vp}-set-top`);
    await shot(page, `${vp}-set-full`, { fullPage: true });

    await clickView(page, "OUR BESTSELLERS");
    r = await read(page);
    notes.push(`[${vp}] bestsellers: ${r.url} cards=${r.cards.map((c) => c.name).join(" | ")} pills=${r.pills.join(",")} small=${r.small.join(", ")}`);
    ok(r.url === "/bold-nocturne-set?utm_source=meta&utm_campaign=wear-both&fbclid=abc&view=bestsellers", `${vp}: bestsellers url ${r.url}`);
    ok(r.historyLength === hist, `${vp}: history grew on switch ${hist} -> ${r.historyLength}`);
    ok(r.cards.length >= 4 && r.pills.length > 0, `${vp}: bestsellers ${r.cards.length} cards, pills ${r.pills}`);
    ok(r.overflowX <= 0, `${vp}: bestsellers scrolls sideways by ${r.overflowX}`);
    ok(r.small.length === 0, `${vp}: small targets in bestsellers: ${r.small.join(", ")}`);
    await shot(page, `${vp}-bestsellers-top`);

    await clickView(page, "ALL PIECES");
    r = await read(page);
    notes.push(`[${vp}] all: ${r.url} cards=${r.cards.length} pills=${r.pills.join(",")} small=${r.small.join(", ")}`);
    ok(r.url === "/bold-nocturne-set?utm_source=meta&utm_campaign=wear-both&fbclid=abc&view=all", `${vp}: all url ${r.url}`);
    ok(r.cards.length === 30, `${vp}: all view ${r.cards.length} cards`);
    ok(r.overflowX <= 0, `${vp}: all scrolls sideways by ${r.overflowX}`);
    ok(r.small.length === 0, `${vp}: small targets in all: ${r.small.join(", ")}`);
    await shot(page, `${vp}-all-top`);

    // a category, then back to the set: the category must not follow
    await page.locator("main button", { hasText: /^EARRINGS$/ }).first().click(); await sleep(800);
    r = await read(page);
    ok(/category=Earrings/.test(r.url), `${vp}: category not in url ${r.url}`);
    await clickView(page, "THE SET");
    r = await read(page);
    ok(r.url === "/bold-nocturne-set?utm_source=meta&utm_campaign=wear-both&fbclid=abc", `${vp}: back to set url ${r.url}`);
    ok(r.cards.length === 3, `${vp}: back to set ${r.cards.length} cards`);
    ok(r.historyLength === hist, `${vp}: history grew ${hist} -> ${r.historyLength}`);
    ok(errors.length === 0, `${vp}: errors ${errors.join(" / ")}`);
    await context.close();
  }

  /* First paint with Shopify's answer held back 3 s. */
  {
    const { page, context, errors } = await open("small", "/bold-nocturne-set", { delay: 3000, wait: 0 });
    await sleep(600);
    const r = await read(page);
    notes.push(`[delay] at ~0.6 s: ${r.cards.map((c) => c.name).join(" | ")}`);
    ok(r.cards.length === 3, `delay: ${r.cards.length} cards before Shopify answered`);
    await shot(page, "small-delayed-first-paint");
    await sleep(4000);
    const later = await read(page);
    ok(later.cards.length === 3, `delay: ${later.cards.length} cards after Shopify answered`);
    ok(errors.length === 0, `delay errors ${errors.join(" / ")}`);
    await context.close();
  }

  /* The bracelet sold out in Shopify's answer; then the chain unlisted. */
  for (const [label, tamper] of [["sold", { "bold-nocturne-bracelet": "sold" }], ["gone", { "bold-nocturne-chain": "gone" }]]) {
    for (const vp of ["small", "laptop"]) {
      const { page, context, errors } = await open(vp, "/bold-nocturne-set", { tamper, wait: 5000 });
      let r = await read(page);
      notes.push(`[${label} ${vp}] ${JSON.stringify(r.cards)} total="${r.total}"`);
      if (label === "sold") {
        const b = r.cards.find((c) => c.name === "Bold Nocturne Bracelet");
        ok(b && b.sold && b.disabled, `${label}: bracelet not drawn sold out ${JSON.stringify(b)}`);
        ok(r.cards[2]?.name === "Bold Nocturne Bracelet", `${label}: sold-out bracelet not last`);
      } else {
        ok(r.cards.length === 2 && !r.cards.some((c) => /Chain/.test(c.name)), `${label}: unlisted chain still shown`);
      }
      ok(!r.total, `${label}: set total still shown: ${r.total}`);
      await shot(page, `${vp}-${label}`, { fullPage: vp === "small" });
      // catalogue view too: the sold-out bracelet sinks/flags there as well
      if (label === "sold") {
        await clickView(page, "ALL PIECES"); await sleep(3000);
        const all = await page.evaluate(() => [...document.querySelectorAll("main article.jewel-shop-card")].map((c) => [c.querySelector("h3")?.textContent, /SOLD OUT/.test(c.textContent)]));
        const hit = all.find(([n]) => n === "Bold Nocturne Bracelet");
        notes.push(`[${label} ${vp} all] bracelet in first 30: ${JSON.stringify(hit)}`);
        ok(!hit || hit[1], `${label}: catalogue shows bracelet buyable`);
        await clickView(page, "THE SET");
        r = await read(page);
        ok(r.cards.find((c) => /Bracelet/.test(c.name))?.sold, `${label}: back on set the bracelet looks buyable`);
      }
      ok(errors.length === 0, `${label} ${vp} errors ${errors.join(" / ")}`);
      await context.close();
    }
  }

  /* A bag already holding the drops: the page still draws, the header counts it, nothing is added. */
  {
    const seed = { items: [{ id: "bold-nocturne-drops", variantId: "gid://shopify/ProductVariant/0", lineId: "l-drops", name: "Bold Nocturne Drops", price: 1299, priceLabel: "₹1,299", currencyCode: "INR", image: "", quantity: 1 }], cartId: null, checkoutUrl: null };
    const { page, context, errors } = await open("phone", "/bold-nocturne-set", { seed });
    const r = await read(page);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("naira-shopify-cart")).items.length);
    ok(r.cards.length === 3 && stored === 1, `seeded: cards ${r.cards.length}, bag lines ${stored}`);
    await shot(page, "phone-seeded-bag");
    ok(errors.length === 0, `seeded errors ${errors.join(" / ")}`);
    await context.close();
  }

  await browser.close();
  console.log(notes.join("\n"));
  console.log(`\nrefused mutations: ${refused}, aborted reporting: ${aborted}`);
  console.log(fails.length ? `FAILS (${fails.length}):\n- ${fails.join("\n- ")}` : "ALL CHECKS PASSED");
})().catch((e) => { console.error(e); process.exit(1); });
