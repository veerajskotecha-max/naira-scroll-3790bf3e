/* q1.cjs <w> <h> <part>: every state: tap areas under 44, text under 12px, low contrast, controls without a name, sideways scroll, pictures missing; part k: keyboard */
const { chromium } = require("playwright");
const [w, h, part = "a"] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: part !== "k", isMobile: part !== "k", reducedMotion: part === "k" ? "reduce" : "no-preference" });
  const p = await c.newPage(); p.setDefaultTimeout(6000); const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("requestfailed", (r) => errs.push("failed " + r.url()));
  const go = async (x) => { await p.goto("about:blank"); await p.goto("http://127.0.0.1:4820/" + x, { waitUntil: "load" }); await p.waitForTimeout(900); };
  const look = async (name) => {
    const r = await p.evaluate(() => {
      const out = [], W = innerWidth; const dlg = [...document.querySelectorAll('[role="dialog"],dialog[open]')].filter((d) => d.getBoundingClientRect().width && getComputedStyle(d).visibility !== "hidden").pop(); const root = dlg || document.body;
      const lin = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, lum = (c) => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]); const rgb = (s) => { const m = s.match(/[\d.]+/g).map(Number); return m; };
      const hid = (e) => { for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.visibility === "hidden" || s.display === "none" || +s.opacity < .05 || x.hasAttribute("inert")) return true; } return false; };
      for (const e of root.querySelectorAll("a[href],button,input,select,summary,[role=button],[tabindex='0']")) {
        if (hid(e) || e.disabled) continue; const r = e.getBoundingClientRect(); if (!r.width) continue;
        const name = (e.getAttribute("aria-label") || e.innerText || e.querySelector("img[alt]:not([alt=''])")?.alt || e.placeholder || (e.getAttribute("aria-labelledby") && document.getElementById(e.getAttribute("aria-labelledby"))?.innerText) || e.closest("label")?.innerText || "").trim();
        if (!name) out.push("no name: " + e.outerHTML.slice(0, 90));
        // the real touch area: walk out from the middle
        if (r.right < 0 || r.left > W) continue; e.scrollIntoView({ block: "center", inline: "nearest" }); const q = e.getBoundingClientRect(), x = Math.min(Math.max(q.left + q.width / 2, 2), W - 2), y = q.top + q.height / 2;
        const hit = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (e === t || e.contains(t) || (t.closest("label") && t.closest("label").contains(e))); };
        if (!hit(x, y)) { out.push("covered: " + (name || e.className).slice(0, 40)); continue; }
        let u = 0, d = 0, l = 0, rr = 0; while (u < 60 && hit(x, y - u - 1)) u++; while (d < 60 && hit(x, y + d + 1)) d++; while (l < 60 && hit(x - l - 1, y)) l++; while (rr < 60 && hit(x + rr + 1, y)) rr++;
        const H = u + d + 1, V = l + rr + 1; if (H < 40 || (V < 40 && l < 60 && rr < 60)) out.push(`touch ${V}×${H}: ${name.replace(/\s+/g, " ").slice(0, 40)}`);
      }
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) { const e = walk.currentNode.parentElement, t = walk.currentNode.data.trim(); if (!t || hid(e) || /^(SCRIPT|STYLE)$/.test(e.tagName)) continue; const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (!r.width || r.width < 3) continue; const px = parseFloat(s.fontSize); if (px < 12) out.push(`small ${px}: ${t.slice(0, 30)}`);
        let bg = [255, 255, 255]; for (let x = e; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if ((c[3] ?? 1) > .9) { bg = c; break; } } const c1 = lum(rgb(s.color)), c2 = lum(bg), C = (Math.max(c1, c2) + .05) / (Math.min(c1, c2) + .05); if (C < 4.5 && !e.closest("[disabled],[aria-disabled=true]")) out.push(`contrast ${C.toFixed(1)}: ${t.slice(0, 40)} <${e.tagName} ${e.className}>`); }
      if (document.scrollingElement.scrollWidth > W) out.push("sideways " + document.scrollingElement.scrollWidth);
      for (const i of root.querySelectorAll("img")) if (i.complete && !i.naturalWidth) out.push("picture missing " + i.src.slice(-30));
      return [...new Set(out)];
    });
    console.log(`${name}: ${r.length ? "\n   " + r.join("\n   ") : "ok"}`);
  };
  const tap = (s) => p.locator(s).first().click();
  if (part === "a") {
    await go(""); await look("shop all");
    await p.evaluate(() => scrollTo(0, 0)); await p.getByRole("button", { name: /^Filter/ }).first().click(); await p.waitForTimeout(500); await look("filter");
    await go(""); await p.getByRole("button", { name: /menu/i }).first().click(); await p.waitForTimeout(500); await look("menu"); await p.locator("input[type=search],input").first().fill("heart"); await p.waitForTimeout(400); await look("search");
  } else if (part === "b") {
    for (const x of ["mesh-band-ring", "bold-nocturne-chain", "emerald-carre-bracelet", "woven-gold-hoops"]) { await go("#" + x); await look(x); }
  } else if (part === "c") {
    await go(""); await p.getByRole("button", { name: /: Baguette Eternity Band/ }).first().click(); await p.waitForTimeout(700); await look("plus: " + (await p.evaluate(() => [...document.querySelectorAll('[role=dialog]')].filter((d) => d.getBoundingClientRect().width).map((d) => d.getAttribute("aria-label") || d.className).join()))); await go("#woven-gold-hoops"); await p.getByRole("button", { name: /add to bag/i }).first().click(); await p.waitForTimeout(900); await look("bag");
  } else {
    await go(""); const at = () => p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e), r = e.getBoundingClientRect(); return { name: (e.getAttribute("aria-label") || e.innerText || e.placeholder || e.tagName).replace(/\s+/g, " ").trim().slice(0, 36), ring: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 || s.boxShadow !== "none", seen: r.bottom > 0 && r.top < innerHeight, dlg: !!e.closest("[role=dialog],dialog") }; });
    let bad = 0; const seen = []; for (let i = 0; i < 24; i++) { await p.keyboard.press("Tab"); const a = await at(); seen.push(a.name); if (!a.ring || !a.seen) { bad++; console.log("  no ring/unseen", JSON.stringify(a)); } } console.log("tab order:", seen.join(" | "), "bad", bad);
    for (const [say, open] of [["menu", async () => { await p.getByRole("button", { name: /menu/i }).first().focus(); await p.keyboard.press("Enter"); }], ["filter", async () => { await p.getByRole("button", { name: /^Filter/ }).first().focus(); await p.keyboard.press("Enter"); }], ["bag", async () => { await p.getByRole("button", { name: /bag/i }).first().focus(); await p.keyboard.press("Enter"); }]]) { await go(""); await open(); await p.waitForTimeout(500); let out = 0; const first = await at(); for (let i = 0; i < 40; i++) { await p.keyboard.press("Tab"); if (!(await at()).dlg) out++; } await p.keyboard.press("Escape"); await p.waitForTimeout(500); const back = await at(); const open2 = await p.evaluate(() => [...document.querySelectorAll("[role=dialog]")].filter((d) => d.getBoundingClientRect().width && getComputedStyle(d).visibility !== "hidden").length); console.log(say, "first:", first.name, first.dlg, "| left the sheet", out, "times | after Esc on:", back.name, "open", open2); }
  }
  console.log("errors", errs); await b.close();
})();
