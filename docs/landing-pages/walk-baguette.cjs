/* The Baguette Bracelet landing page, walked in a real browser as a shopper would.
   node walk.cjs <base> <tag>
   Reads are real (the Storefront listings and Shopify's image CDN). NOTHING is written anywhere:
   every Storefront mutation is refused before it leaves, every reporting host is aborted, and no
   checkout or WhatsApp link is followed. The buy buttons are never pressed; the bag's states are
   seeded in the browser's own storage. The offer's rates are typed here, not read from the site. */
const { chromium } = require("playwright");
const path = require("node:path");
const fs = require("node:fs");
const BASE = process.argv[2] || "http://127.0.0.1:5183";
const TAG = process.argv[3] || "walk";
const URL_PATH = process.argv[4] || "/baguette-bracelet";
const OUT = path.join(__dirname, "shots", TAG);
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VP = {
  small: { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  narrow: { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  laptop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  tablet: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
};
const COLOURS = [
  ["Violet", "amethyst-baguette-bracelet", "Violet, cut in steps."],
  ["Silver", "crystal-baguette-bracelet-silver", "Clear light, cut in steps, rhodium coated."],
  ["Navy", "navy-baguette-bracelet", "Ink blue, cut in steps."],
  ["Pink", "pink-baguette-bracelet", "Soft pink, cut in steps."],
  ["Clear", "crystal-baguette-bracelet", "Clear light, cut in steps."],
  ["Rouge", "rouge-baguette-bracelet", "Red, cut in steps."],
  ["Noir", "noir-baguette-bracelet", "Black, cut in steps."],
];
const PRICE = 1299;
const RATE = [0, 0, 0.1, 0.2, 0.2, 0.2, 0.2, 0.2]; // the owner's offer, by number of pieces
const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const fails = []; const notes = [];
const ok = (cond, what) => { if (!cond) fails.push(what); return cond; };
let refused = 0, aborted = 0;
const line = (name, handle, variant) => ({ id: handle, variantId: variant, lineId: `l-${handle}`, name, price: PRICE, priceLabel: inr(PRICE), currencyCode: "INR", image: "", quantity: 1 });

(async () => {
  const browser = await chromium.launch({ args: ["--disable-blink-features=AutomationControlled"] });
  const open = async (vp, url, { seed, tamper } = {}) => {
    const context = await browser.newContext({ ...VP[vp] });
    await context.route("**/*", async (route) => {
      const req = route.request(); const u = req.url();
      const local = /^https?:\/\/127\.0\.0\.1/.test(u);
      if (!local && /(facebook\.(net|com)|fbcdn|clarity\.ms|googletagmanager|google-analytics|doubleclick|pickrr|fastrr|shiprocket|wigzo|cloudflareinsights|wa\.me|whatsapp|tinybird)/.test(u)) { aborted++; return route.abort(); }
      if (/\/functions\/v1\//.test(u)) { aborted++; return route.abort(); }
      if (req.method() !== "GET" && /supabase\.co\/rest/.test(u)) { aborted++; return route.abort(); }
      if (req.method() === "POST" && /graphql/.test(u) && /mutation/.test(req.postData() || "")) { refused++; return route.abort(); }
      /* What Shopify answers for one listing, changed on its way to the page: a colour sold out, or unlisted. */
      if (tamper && req.method() === "POST" && /graphql/.test(u)) {
        const body = req.postData() || "";
        const hit = Object.keys(tamper).find((handle) => body.includes(`"${handle}"`));
        if (hit) {
          const res = await route.fetch();
          const json = await res.json();
          if (tamper[hit] === "gone") json.data.product = null;
          else if (json.data?.product) {
            json.data.product.availableForSale = false;
            for (const e of json.data.product.variants.edges) e.node.availableForSale = false;
          }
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
    await page.waitForSelector("[data-baguette-page] h1", { timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    await sleep(3200);
    return { page, context, errors };
  };
  const read = (page) => page.evaluate(() => {
    const t = (el) => (el?.textContent || "").replace(/\s+/g, " ").trim();
    const vis = (el) => !!el && getComputedStyle(el).display !== "none" && el.getBoundingClientRect().width > 0;
    const box = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right), w: Math.round(b.width), h: Math.round(b.height) }; };
    const lead = [...document.querySelectorAll(".bq-frame img, [data-baguette-page] .lg\\:sticky img")].filter(vis)[0];
    const bar = document.querySelector("[data-buy-bar]");
    return {
      colour: document.querySelector("[data-baguette-page]")?.getAttribute("data-colour"),
      chips: [...document.querySelectorAll("[data-colours] .bq-colour")].map((b) => ({ name: t(b), checked: b.getAttribute("aria-checked"), sold: b.hasAttribute("data-sold-out"), label: b.getAttribute("aria-label"), box: box(b) })),
      lead: lead?.currentSrc || lead?.src || "",
      lede: t(document.querySelector("[data-lede]")),
      price: t(document.querySelector("#baguette-price")), priceBox: box(document.querySelector("#baguette-price")),
      actions: [...document.querySelectorAll("#baguette-actions > button")].map((b) => ({ text: t(b), box: box(b), disabled: b.disabled })),
      ship: t(document.querySelector("[data-ship]")),
      offerNote: (() => { const el = document.querySelector("[data-offer-note]"); return el && !el.hidden ? t(el) : ""; })(),
      rungs: [...document.querySelectorAll("[data-offer-ladder] li")].map((li) => [...li.children].map((c) => t(c)).join(" | ")),
      stack: {
        label: t(document.querySelector("[data-stack-label]")), total: t(document.querySelector("[data-stack-total]")), nudge: t(document.querySelector("[data-stack-nudge]")),
        button: t(document.querySelector("[data-stack-add]")), disabled: document.querySelector("[data-stack-add]")?.disabled,
        sum: t(document.querySelector("[data-stack] .rn-bundle__sum")),
        tiles: [...document.querySelectorAll("[data-stack] .bq-tile")].map((l) => ({ name: t(l), on: l.hasAttribute("data-on"), fixed: l.hasAttribute("data-fixed"), label: l.querySelector("input")?.getAttribute("aria-label"), box: box(l) })),
      },
      bar: bar ? { vis: getComputedStyle(bar).visibility, top: Math.round(bar.getBoundingClientRect().top), text: t(bar) } : null,
      url: location.pathname + location.search, historyLength: history.length, title: document.title,
      overflowX: document.documentElement.scrollWidth - innerWidth,
      inner: [innerWidth, innerHeight],
      h1s: document.querySelectorAll("h1").length, mains: document.querySelectorAll("main").length,
      tag: [...document.querySelectorAll(".rn-tag")].filter(vis).map(t),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"), robots: document.querySelector('meta[name="robots"]')?.getAttribute("content"),
      description: document.querySelector('meta[name="description"]')?.getAttribute("content"),
      links: [...document.querySelectorAll(".bq-links a")].map((a) => a.getAttribute("href")),
    };
  });
  const shot = (page, name, opts = {}) => page.screenshot({ path: path.join(OUT, `${name}.png`), ...opts });

  /* 1. Arrival, empty bag, on each screen: the first screen, the counts, the offer's figures. */
  for (const vp of ["small", "phone", "narrow", "laptop", "tablet"]) {
    const o = await open(vp, URL_PATH);
    try {
      const m = await read(o.page);
      const tag = `arrival on ${vp}`;
      ok(m.colour === "violet", `${tag}: opens on ${m.colour}, not violet`);
      ok(m.chips.length === 7 && m.chips.map((c) => c.name).join(",") === COLOURS.map((c) => c[0]).join(","), `${tag}: colours are ${m.chips.map((c) => c.name)}`);
      ok(m.chips.filter((c) => c.checked === "true").length === 1 && m.chips[0].checked === "true", `${tag}: the chosen colour is not marked once`);
      ok(/amethyst-baguette-bracelet-01\./.test(m.lead), `${tag}: lead photo is ${m.lead.split("/").pop()}`);
      ok(m.lede === "Violet, cut in steps. Seven colours, ₹1,299 each.", `${tag}: lede "${m.lede}"`);
      ok(/^₹1,299\s*incl\. 3% GST$/.test(m.price), `${tag}: price "${m.price}"`);
      ok(m.overflowX <= 0, `${tag}: page is ${m.overflowX}px wider than the screen`);
      ok(m.h1s === 1 && m.mains === 1, `${tag}: ${m.h1s} h1, ${m.mains} main`);
      ok(m.tag.length === 1 && m.tag[0] === "New colours are here", `${tag}: tag ${JSON.stringify(m.tag)}`);
      ok(m.title === "Baguette Bracelet in Seven Colours | Naira Flore", `${tag}: title "${m.title}"`);
      ok(m.canonical === "https://nairaflore.com/baguette-bracelet" && /^index/.test(m.robots || ""), `${tag}: canonical ${m.canonical}, robots ${m.robots}`);
      ok(m.rungs.length === 2 && /Buy 2 \| Extra 10% off \| ₹1,169 each/.test(m.rungs[0]) && /Buy 3 \| Extra 20% off \| ₹1,039 each/.test(m.rungs[1]), `${tag}: offer ${JSON.stringify(m.rungs)}`);
      ok(m.actions.length === 2 && m.actions[0].text === "Buy now" && /^Add to bag\s*₹1,299$/.test(m.actions[1].text), `${tag}: buttons ${JSON.stringify(m.actions.map((a) => a.text))}`);
      ok(/^Violet in stock/.test(m.ship), `${tag}: ship line "${m.ship}"`);
      /* At 320px seven swatches share 288px: 39px each is accepted there, and only there. */
      const minW = vp === "narrow" ? 38.5 : 43.5;
      for (const c of m.chips) ok(c.box.w >= minW && c.box.h >= 44, `${tag}: ${c.name} swatch is ${c.box.w}x${c.box.h}`);
      if (vp !== "laptop" && vp !== "tablet") {
        /* At 320x568 the bar would cover the price on arrival, so it waits: accepted at that width only. */
        if (vp !== "narrow") ok(m.bar.vis === "visible", `${tag}: buy bar is ${m.bar.vis} while the buttons are ${m.actions[1].box.bottom > m.inner[1] ? "below the screen" : "on screen"}`);
        if (m.bar.vis === "visible") ok(m.priceBox.bottom <= m.bar.top, `${tag}: the price (to ${m.priceBox.bottom}px) is under the buy bar (from ${m.bar.top}px)`);
        notes.push(`${tag}: photo to ${(await o.page.evaluate(() => Math.round(document.querySelector(".bq-frame").getBoundingClientRect().bottom)))}px, colours to ${m.chips[0].box.bottom}px, price to ${m.priceBox.bottom}px, bar from ${m.bar.top}px of ${m.inner[1]}px`);
      }
      ok(m.links.length === 7 && m.links.every((href, i) => href === `/jewellery/${COLOURS[i][1]}`), `${tag}: colour pages ${JSON.stringify(m.links)}`);
      ok(m.stack.tiles.length === 7, `${tag}: ${m.stack.tiles.length} stack tiles`);
      ok(o.errors.length === 0, `${tag}: ${o.errors.join(" | ")}`);
      await shot(o.page, `${vp}-01-arrival`);
    } finally { await o.context.close(); }
  }

  /* 2. Every colour, on a phone: the photographs, the words and the address follow; nothing else moves. */
  {
    const o = await open("phone", URL_PATH);
    try {
      const first = await read(o.page);
      for (const [name, handle, sentence] of COLOURS.slice(1).concat([COLOURS[0]])) {
        await o.page.click(`[data-colours] [data-colour="${name.toLowerCase()}"]`);
        await sleep(1300);
        const m = await read(o.page);
        const tag = `picking ${name}`;
        ok(m.colour === name.toLowerCase(), `${tag}: page is on ${m.colour}`);
        ok(new RegExp(`${handle}-01\\.`).test(m.lead), `${tag}: lead photo is ${m.lead.split("/").pop()}`);
        ok(m.lede === `${sentence} Seven colours, ₹1,299 each.`, `${tag}: lede "${m.lede}"`);
        ok(m.url === `/baguette-bracelet?colour=${name.toLowerCase()}`, `${tag}: address ${m.url}`);
        ok(m.historyLength === first.historyLength, `${tag}: history grew to ${m.historyLength}`);
        ok(m.ship.startsWith(`${name} in stock`), `${tag}: ship "${m.ship}"`);
        ok(m.chips.filter((c) => c.checked === "true").map((c) => c.name).join() === name, `${tag}: marked ${m.chips.filter((c) => c.checked === "true").map((c) => c.name)}`);
        ok(m.bar.text.includes(name), `${tag}: bar says "${m.bar.text}"`);
        ok(m.priceBox.top === first.priceBox.top, `${tag}: the price moved from ${first.priceBox.top}px to ${m.priceBox.top}px`);
        if (name === "Navy" || name === "Silver" || name === "Noir") await shot(o.page, `phone-02-${name.toLowerCase()}`);
      }
      /* The photograph being looked at is kept when the colour changes. */
      await o.page.evaluate(() => { const el = document.querySelector(".scrollbar-hide"); el.scrollTo({ left: el.offsetWidth * 1, behavior: "instant" }); });
      await sleep(700);
      await o.page.click('[data-colours] [data-colour="rouge"]');
      await sleep(1500);
      const kept = await o.page.evaluate(() => { const el = document.querySelector(".scrollbar-hide"); const i = Math.round(el.scrollLeft / el.offsetWidth); const img = el.querySelectorAll("img")[i]; return { i, src: img?.currentSrc || "" }; });
      ok(kept.i === 1 && /rouge-baguette-bracelet-03\./.test(kept.src), `a new colour did not keep the wrist photograph: slide ${kept.i}, ${kept.src.split("/").pop()}`);
      await shot(o.page, "phone-03-rouge-on-the-wrist");
      ok(o.errors.length === 0, `picking colours: ${o.errors.join(" | ")}`);
    } finally { await o.context.close(); }
  }

  /* 3. An advert for one colour: ?colour=navy opens on Navy, with the advert's own query kept. */
  {
    const o = await open("phone", `${URL_PATH}?colour=navy&utm_source=ig&fbclid=TESTONLY`);
    try {
      const m = await read(o.page);
      ok(m.colour === "navy" && /navy-baguette-bracelet-01\./.test(m.lead), `?colour=navy opened on ${m.colour}, ${m.lead.split("/").pop()}`);
      await o.page.click('[data-colours] [data-colour="pink"]');
      await sleep(900);
      const n = await read(o.page);
      ok(/colour=pink/.test(n.url) && /utm_source=ig/.test(n.url) && /fbclid=TESTONLY/.test(n.url), `the advert's query was not kept: ${n.url}`);
      const o2 = await read(o.page);
      ok(o2.stack.tiles.filter((t) => t.on).map((t) => t.name).join() === "Pink,Clear", `stack follows the colour: ${o2.stack.tiles.filter((t) => t.on).map((t) => t.name)}`);
    } finally { await o.context.close(); }
    const bad = await open("phone", `${URL_PATH}?colour=teal`);
    try { const m = await read(bad.page); ok(m.colour === "violet", `an unknown colour opened on ${m.colour}`); } finally { await bad.context.close(); }
  }

  /* 4. Stack the colours, empty bag: the figures at two, three and four pieces, to the rupee. */
  {
    const o = await open("phone", URL_PATH);
    try {
      await o.page.evaluate(() => document.querySelector("[data-stack]").scrollIntoView({ block: "center" }));
      await sleep(900);
      let m = await read(o.page);
      const total = (n) => Math.round(n * PRICE * (1 - RATE[n]));
      ok(m.stack.tiles.filter((t) => t.on).map((t) => t.name).join() === "Violet,Clear", `stack opens on ${m.stack.tiles.filter((t) => t.on).map((t) => t.name)}`);
      ok(m.stack.label === "2 pieces · extra 10% off", `stack label "${m.stack.label}"`);
      ok(m.stack.total === `2 pieces together: ${inr(total(2))}was ${inr(2 * PRICE)}`, `stack total "${m.stack.total}" (expected ${inr(total(2))})`);
      ok(m.stack.sum.includes(`You save ${inr(2 * PRICE - total(2))}`), `stack saving in "${m.stack.sum}"`);
      ok(m.stack.nudge === "Tick one more for 20% off all three.", `nudge "${m.stack.nudge}"`);
      ok(new RegExp(`^Add 2 pieces\\s*${inr(total(2))}$`).test(m.stack.button), `button "${m.stack.button}"`);
      ok(m.bar.vis === "hidden", `the buy bar is ${m.bar.vis} while the stack's own button is on screen`);
      for (const t of m.stack.tiles) ok(t.box.w >= 44 && t.box.h >= 44, `stack tile ${t.name} is ${t.box.w}x${t.box.h}`);
      await shot(o.page, "phone-04-stack-two");
      await o.page.click('[data-stack-colour="rouge"]');
      await sleep(500);
      m = await read(o.page);
      ok(m.stack.label === "3 pieces · extra 20% off" && m.stack.total === `3 pieces together: ${inr(total(3))}was ${inr(3 * PRICE)}`, `three: "${m.stack.label}" "${m.stack.total}" (expected ${inr(total(3))})`);
      ok(m.stack.sum.includes(`You save ${inr(3 * PRICE - total(3))}`) && m.stack.nudge === "", `three: "${m.stack.sum}" nudge "${m.stack.nudge}"`);
      await shot(o.page, "phone-05-stack-three");
      await o.page.click('[data-stack-colour="noir"]');
      await sleep(500);
      m = await read(o.page);
      ok(m.stack.label === "4 pieces · extra 20% off" && m.stack.total === `4 pieces together: ${inr(total(4))}was ${inr(4 * PRICE)}`, `four: "${m.stack.label}" "${m.stack.total}" (expected ${inr(total(4))})`);
      /* Hers now: a new colour above does not move her ticks. */
      await o.page.click('[data-colours] [data-colour="silver"]');
      await sleep(700);
      m = await read(o.page);
      ok(m.stack.tiles.filter((t) => t.on).map((t) => t.name).join() === "Violet,Clear,Rouge,Noir", `her ticks moved: ${m.stack.tiles.filter((t) => t.on).map((t) => t.name)}`);
      for (const c of ["violet", "clear", "rouge", "noir"]) { await o.page.click(`[data-stack-colour="${c}"]`); await sleep(120); }
      await sleep(400);
      m = await read(o.page);
      ok(m.stack.disabled === true && m.stack.button === "Add together" && /Tick the colours you want\./.test(m.stack.sum), `nothing ticked: "${m.stack.button}" ${m.stack.disabled} "${m.stack.sum}"`);
      await o.page.click('[data-stack-colour="pink"]');
      await sleep(400);
      m = await read(o.page);
      ok(m.stack.total === `1 piece: ${inr(PRICE)}` && m.stack.nudge === "Tick one more for 10% off both." && m.stack.label === "Buy 2 · extra 10% off", `one: "${m.stack.total}" "${m.stack.nudge}" "${m.stack.label}"`);
      ok(o.errors.length === 0, `stack: ${o.errors.join(" | ")}`);
    } finally { await o.context.close(); }
  }

  /* 5. A bag that already holds Violet: the page does not sell it twice, and says what another colour does. */
  {
    const seed = { items: [line("Amethyst Baguette Bracelet", "amethyst-baguette-bracelet", "gid://shopify/ProductVariant/51063576297634")], cartId: null, checkoutUrl: null };
    const o = await open("phone", URL_PATH, { seed });
    try {
      let m = await read(o.page);
      ok(m.actions[1].text === "View bag", `Violet in the bag: button "${m.actions[1].text}"`);
      ok(/in your bag/i.test(m.offerNote), `Violet in the bag: note "${m.offerNote}"`);
      const violet = m.stack.tiles[0];
      ok(violet.fixed && violet.on && /In your bag/.test(violet.name), `Violet's tile: ${JSON.stringify(violet)}`);
      ok(m.stack.tiles.filter((t) => t.on && !t.fixed).map((t) => t.name).join() === "Clear", `stack opens on ${m.stack.tiles.filter((t) => t.on && !t.fixed).map((t) => t.name)}`);
      /* one piece in the bag at ₹1,299; with Clear the two are ₹2,338: it adds ₹1,039 */
      ok(m.stack.total === `Adds${inr(Math.round(2 * PRICE * 0.9) - PRICE)}to your total`, `stack with a bag: "${m.stack.total}"`);
      ok(m.stack.label === "Extra 10% off your whole bag", `label with a bag: "${m.stack.label}"`);
      await o.page.click('[data-colours] [data-colour="navy"]');
      await sleep(900);
      m = await read(o.page);
      ok(/^Add to bag/.test(m.actions[1].text), `Navy beside Violet in the bag: button "${m.actions[1].text}"`);
      ok(m.offerNote === `Add to bag and everything in it gets 10% off. Your total goes up by ${inr(Math.round(2 * PRICE * 0.9) - PRICE)}, not ${inr(PRICE)}.`, `note for a second colour: "${m.offerNote}"`);
      await o.page.evaluate(() => document.querySelector("#baguette-actions").scrollIntoView({ block: "center" }));
      await sleep(600);
      await shot(o.page, "phone-06-second-colour-with-a-bag");
      ok(o.errors.length === 0, `with a bag: ${o.errors.join(" | ")}`);
    } finally { await o.context.close(); }
  }

  /* 6. A colour Shopify has sold out, and one it no longer lists (answers changed on their way in; nothing in Shopify is touched). */
  {
    const o = await open("phone", URL_PATH, { tamper: { "amethyst-baguette-bracelet": "sold", "noir-baguette-bracelet": "gone" } });
    try {
      await sleep(1500);
      let m = await read(o.page);
      ok(m.chips.length === 6 && !m.chips.some((c) => c.name === "Noir"), `an unlisted colour is still offered: ${m.chips.map((c) => c.name)}`);
      ok(m.colour === "silver", `with Violet sold out the page opened on ${m.colour}`);
      ok(/Six colours, ₹1,299 each\.$/.test(m.lede), `count with one colour unlisted: "${m.lede}"`);
      ok(m.title === "Baguette Bracelet in Six Colours | Naira Flore", `title "${m.title}"`);
      ok(m.chips[0].sold && m.chips[0].label === "Violet, sold out", `Violet's swatch: ${JSON.stringify(m.chips[0])}`);
      const tile = m.stack.tiles.find((t) => /Violet/.test(t.name));
      ok(tile && tile.fixed && !tile.on && /Sold out/.test(tile.name), `Violet's tile: ${JSON.stringify(tile)}`);
      await o.page.click('[data-colours] [data-colour="violet"]');
      await sleep(900);
      m = await read(o.page);
      ok(m.actions.length === 1 && m.actions[0].text === "Pre-order on WhatsApp", `sold out: buttons ${JSON.stringify(m.actions.map((a) => a.text))}`);
      ok(/^Violet is sold out for now\./.test(m.ship), `sold out: "${m.ship}"`);
      ok(m.rungs.length === 0, "sold out: the offer panel is still drawn");
      await shot(o.page, "phone-07-violet-sold-out");
      ok(o.errors.length === 0, `sold out: ${o.errors.join(" | ")}`);
    } finally { await o.context.close(); }
  }

  /* 7. The lower page: dropdowns, the buy bar's coming and going, the keyboard, the zoom. */
  {
    const o = await open("phone", URL_PATH);
    try {
      await o.page.evaluate(() => document.querySelector("#baguette-actions").scrollIntoView({ block: "center" }));
      await sleep(700);
      let m = await read(o.page);
      ok(m.bar.vis === "hidden", `the buy bar is ${m.bar.vis} while Add to bag is on screen`);
      await o.page.evaluate(() => document.querySelector("#baguette-panel-details").closest("details").scrollIntoView({ block: "center" }));
      await sleep(500);
      await o.page.click('details:has(#baguette-panel-details) > summary');
      await sleep(1600);
      const details = await o.page.evaluate(() => { const p = document.querySelector("#baguette-panel-details"); return { text: (p.textContent || "").replace(/\s+/g, " ").trim(), guide: p.querySelector("img")?.getAttribute("src") || "" }; });
      ok(/Length\s*Approximately 17\.5 cm/.test(details.text) && /about 47 stones/.test(details.text) && /Fold over clasp/.test(details.text), `details: "${details.text.slice(0, 200)}"`);
      ok(/amethyst-baguette-bracelet-size-guide/.test(details.guide), `size guide: ${details.guide}`);
      await shot(o.page, "phone-08-details-open");
      await o.page.click('details:has(#baguette-panel-care) > summary');
      await o.page.click('details:has(#baguette-panel-delivery) > summary');
      await sleep(600);
      const lower = await o.page.evaluate(() => ({ care: document.querySelector("#baguette-panel-care").textContent.replace(/\s+/g, " ").trim(), delivery: document.querySelector("#baguette-panel-delivery").textContent.replace(/\s+/g, " ").trim() }));
      ok(/Keep it dry and away from perfume/.test(lower.care) && /Will it tarnish\? It is 18K gold coated, made to resist tarnish, and the finish is covered by our 3-year plating assurance\./.test(lower.care), `care: "${lower.care}"`);
      ok(/Free insured shipping across India/.test(lower.delivery) && /Cash on delivery on most pincodes/.test(lower.delivery) && /7-day returns on eligible pieces/.test(lower.delivery), `delivery: "${lower.delivery}"`);
      await o.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await sleep(1500);
      m = await read(o.page);
      ok(m.bar.vis === "visible" && /₹1,299/.test(m.bar.text), `at the foot the bar is ${m.bar.vis}: "${m.bar.text}"`);
      await shot(o.page, "phone-09-foot");
      ok(o.errors.length === 0, `lower page: ${o.errors.join(" | ")}`);
    } finally { await o.context.close(); }
    const k = await open("laptop", URL_PATH);
    try {
      await k.page.focus('[data-colours] [role="radio"][aria-checked="true"]');
      await k.page.keyboard.press("ArrowRight");
      await sleep(700);
      let m = await read(k.page);
      ok(m.colour === "silver", `the right arrow went to ${m.colour}`);
      await k.page.keyboard.press("End");
      await sleep(700);
      m = await read(k.page);
      ok(m.colour === "noir", `End went to ${m.colour}`);
      const tabStops = await k.page.evaluate(() => [...document.querySelectorAll('[data-colours] [role="radio"]')].filter((b) => b.tabIndex === 0).length);
      ok(tabStops === 1, `the colours have ${tabStops} tab stops`);
      await shot(k.page, "laptop-02-noir");
      await k.page.click(".lg\\:sticky button >> nth=1");
      await sleep(900);
      /* The zoom is Radix's dialog, open. A bare [role="dialog"] also matched the site's closed
         navigation menu (#nav-menu, always in the page, aria-hidden), so it read "open" forever. */
      const zoomOpen = () => k.page.evaluate(() => !!document.querySelector('[role="dialog"][data-state="open"]:not(#nav-menu)'));
      const open1 = await zoomOpen();
      ok(open1, "the photo zoom did not open");
      await shot(k.page, "laptop-03-zoom");
      await k.page.goBack();
      await sleep(700);
      const open2 = { dialog: await zoomOpen(), ...(await k.page.evaluate(() => ({ path: location.pathname + location.search, zoomEntry: !!(history.state && history.state.nfZoom) }))) };
      ok(!open2.dialog && !open2.zoomEntry && open2.path === "/baguette-bracelet?colour=noir", `back from the zoom: ${JSON.stringify(open2)}`);
      ok(k.errors.length === 0, `keyboard and zoom: ${k.errors.join(" | ")}`);
    } finally { await k.context.close(); }
  }

  await browser.close();
  console.log(notes.join("\n"));
  console.log(`refused ${refused} mutation(s), aborted ${aborted} reporting request(s)`);
  if (fails.length) { console.log(`\n${fails.length} FAILED:`); for (const f of fails) console.log("  - " + f); process.exit(1); }
  console.log("\nALL CHECKS PASSED");
})().catch((e) => { console.error(e); process.exit(1); });
