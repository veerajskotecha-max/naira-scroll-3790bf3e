/*
  Prerender every route in the built SPA to static HTML.

  Why this exists: `vite build` emits one index.html whose body is an empty
  <div id="root">. Every URL therefore served byte-identical markup with zero
  words, zero headings, and a canonical pointing at the homepage. Crawlers that
  execute JavaScript eventually recovered; the ones that don't — most AI
  crawlers among them — saw nothing at all on any of the ~100 URLs.

  Approach: serve the finished build, drive a real browser over each route, and
  write the resulting DOM back to disk as <route>/index.html. No change to the
  app, the router, or the components — it runs after `vite build` against the
  output.

  Run: npm run build   (build then prerender)
       npm run prerender   (prerender an existing dist/)
*/

import { spawn } from "child_process";
import { mkdirSync, writeFileSync, existsSync, readdirSync, readFileSync, rmSync } from "fs";
import { resolve, join } from "path";
import { homedir } from "os";
import { chromium, type Browser } from "playwright";
import { OUTFITS_PAGE, outfitAddresses, resolveSiteRoutes, type SiteRoute } from "./routes";
import { productAliasFor, withAliasRedirect } from "../src/lib/productAlias";
import { withFallbackGuard } from "../src/lib/fallbackGuard";
import { dropUnusedImagePreloads } from "../src/lib/unusedPreloads";
import { keepOnlyRoutePreloads, staticClosure, type ViteManifest } from "../src/lib/routePreloads";
import { inNewLook, pageFileOf } from "../src/lib/newLook";
import { photographsFirst } from "../src/lib/photographsFirst";
import { programAfter } from "../src/lib/programAfter";
import { routeKeyFor } from "../src/lib/routeCode";
import { REPORTING_REQUEST } from "../src/lib/reportingRequests";

const PORT = Number(process.env.PRERENDER_PORT ?? 4180);
const ORIGIN = `http://127.0.0.1:${PORT}`;
const DIST = resolve("dist");
// Playwright's bundled Chromium is not always on the default lookup path in CI
// images; honour an explicit override when one is provided.
const EXECUTABLE = process.env.PLAYWRIGHT_CHROMIUM_PATH;

/*
  Playwright pins an exact Chromium build number per release, and a prebaked
  image ships whichever build its own Playwright wanted. A patch bump inside a
  caret range is enough to make the two disagree, and then launch() fails
  looking for a directory that was never installed — prerendering silently
  switches off while the build still exits 0.

  So: if the pinned build is missing, use whatever chromium IS installed. A
  build or two apart does not matter for rendering static markup.

  Look where browsers actually live, not only where an env var says. With
  PLAYWRIGHT_BROWSERS_PATH unset, Playwright keeps them in its default cache
  (~/.cache/ms-playwright, or under $XDG_CACHE_HOME), and the official
  Playwright Docker images keep them in /ms-playwright. And accept both folder
  layouts: builds from Playwright 1.57 on are Chrome for Testing, under
  chrome-linux64/ and chrome-headless-shell-linux64/; older builds sit under
  chrome-linux/. Checking only the env var and only the old layout is how the
  move from Playwright 1.59.1 to 1.64.1 switched prerendering off unnoticed.
  package.json therefore pins playwright to 1.59.1, the version the last
  pre-rendered publish used, with an npm override because @lovable.dev/mcp-js
  asks for a newer one as an optional peer. Move that pin only on purpose.
*/
const BROWSER_ROOTS = [
  process.env.PLAYWRIGHT_BROWSERS_PATH,
  process.env.XDG_CACHE_HOME && join(process.env.XDG_CACHE_HOME, "ms-playwright"),
  join(homedir(), ".cache", "ms-playwright"),
  "/ms-playwright",
];
const CHROMIUM_BINARIES = [
  "chrome-linux64/chrome",
  "chrome-headless-shell-linux64/chrome-headless-shell",
  "chrome-linux/chrome",
  "chrome-linux/headless_shell",
];

const findInstalledChromium = (): string | undefined => {
  for (const root of BROWSER_ROOTS) {
    // "0" means "inside node_modules", which Playwright has already searched.
    if (!root || root === "0" || !existsSync(root)) continue;
    let dirs: string[];
    try {
      dirs = readdirSync(root);
    } catch {
      continue;
    }
    const candidates = dirs
      .filter((d) => d.startsWith("chromium"))
      // Prefer the full browser over headless_shell, then the newest build.
      .sort((a, b) => Number(a.includes("headless")) - Number(b.includes("headless")) || b.localeCompare(a, undefined, { numeric: true }));
    for (const dir of candidates) {
      for (const bin of CHROMIUM_BINARIES) {
        const full = join(root, dir, bin);
        if (existsSync(full)) return full;
      }
    }
  }
  return undefined;
};

const waitForServer = async (timeoutMs = 60_000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(ORIGIN);
      if (res.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`preview server did not start on ${ORIGIN}`);
};

/*
  The captured DOM is a running app, not a document. Three things have to be
  undone before it is safe to serve as the initial response.
*/
const clean = (html: string) =>
  html
    // GSAP and the reveal animations write inline opacity/visibility as they
    // run. Whatever value they happened to hold at capture time would be baked
    // in — an element mid-fade would ship as permanently invisible, hiding real
    // content from the crawlers this exists to serve.
    .replace(/(<[^>]+style="[^"]*?)opacity:\s*0(\.\d+)?;?/g, "$1")
    .replace(/(<[^>]+style="[^"]*?)visibility:\s*hidden;?/g, "$1")
    // React re-renders into #root on load, so any scroll position or transient
    // UI state captured here is replaced anyway; strip the attribute rather
    // than serve a stale value.
    .replace(/\sdata-prerender-transient="[^"]*"/g, "")
    /*
      The pixel runs inside the capture browser, which lives on 127.0.0.1, and
      fbevents.js injects its own <script src=".../signals/config/<id>?...
      &domain=127.0.0.1&hme=..."> into the head. Captured verbatim, every
      visitor then downloaded a signals config bound to localhost with a stale
      integrity hash — the served HTML claimed the wrong domain for the pixel.
      The static bootstrap in index.html re-fetches the correct config at
      runtime, so these injected tags must never reach disk.
    */
    .replace(/<script[^>]+src="[^"]*(?:facebook\.net|facebook\.com|fbcdn\.net)[^"]*"[^>]*><\/script>/gi, "")
    .replace(/<link[^>]+href="[^"]*(?:facebook\.net|facebook\.com|fbcdn\.net)[^"]*"[^>]*\/?>/gi, "")
    .replace(/<img[^>]+src="[^"]*facebook\.com\/tr[^"]*"[^>]*\/?>/gi, "")
    /*
      The Google Fonts stylesheet ships as media="print" and is switched to
      "all" at runtime (see index.html). Captured after the switch, every page
      carried it as a normal stylesheet: render-blocking, on another domain,
      before first paint. Put it back the way index.html has it.
    */
    .replace(/(<link\b[^>]*\bid="nf-fonts"[^>]*\bmedia=")all(")/g, "$1print$2")
    // The small notices bring their own rules (14 KB) with the program and put
    // them into the head as it starts: saved as well, every page carried them twice.
    .replace(/<style[^>]*>[^<]*\[data-sonner-toaster\][^<]*<\/style>/g, "");

const routeToFile = (routePath: string) =>
  routePath === "/" ? join(DIST, "index.html") : join(DIST, routePath, "index.html");

/*
  dist/index.html is two things at once: the homepage's own file, and what the
  preview server — and the live host — hands out for any path that has no file
  of its own. Writing the captured homepage over it mid-run meant every route
  captured afterwards started from the homepage's HTML, <head> included, and
  kept it whenever the capture beat Helmet to the head. Live, after rendering
  four routes at a time: 47 of 136 pages, products and journal alike, declaring
  the homepage as their canonical. So the shell stays untouched until the last
  capture is done, and the homepage is written in main() afterwards.
*/
const SHELL_FILE = join(DIST, "index.html");
let capturedHome: string | undefined;
/* Written by `vite build` (build.manifest in vite.config.ts). A route may keep
   the module preloads of its own page chunk and that chunk's static imports;
   see src/lib/routePreloads.ts. */
const MANIFEST_FILE = join(DIST, ".vite", "manifest.json");
let manifest: ViteManifest | null | undefined;
const withRoutePreloadsOnly = (html: string, routePath: string): string => {
  manifest ??= existsSync(MANIFEST_FILE) ? (JSON.parse(readFileSync(MANIFEST_FILE, "utf8")) as ViteManifest) : null;
  // No manifest, no way to tell the page's code apart: keep every preload
  // rather than risk dropping the page's own (that cost 1.2 s once).
  if (!manifest) return html;
  const key = routeKeyFor(routePath);
  const own = key ? staticClosure(manifest, `src/pages/${pageFileOf(key)}.tsx`) : new Set<string>();
  // Without them its first visit is a second slower, and nothing else would say so.
  if (key && !own.size) console.warn(`prerender: the build does not list the code of ${key}, so ${routePath} is saved without its preloads`);
  return keepOnlyRoutePreloads(html, own);
};

/** Routes whose capture was written — the only pages worth a /products/ twin. */
const captured = new Set<string>();

/* The host kills a build that runs too long, and a killed build publishes
   nothing. Stop starting new routes after this budget; unrendered routes fall
   back to the SPA shell, which is degraded rather than broken. */
const BUDGET_MS = Number(process.env.PRERENDER_BUDGET_MS ?? 6 * 60_000);
const STARTED = Date.now();
const CONCURRENCY = Number(process.env.PRERENDER_CONCURRENCY ?? 4);

async function renderAll(browser: Browser, routes: SiteRoute[]) {
  const queue = [...routes];
  const results = await Promise.all(
    Array.from({ length: CONCURRENCY }, () => renderWorker(browser, queue)),
  );
  return {
    written: results.reduce((n, r) => n + r.written, 0),
    failures: results.flatMap((r) => r.failures),
    skipped: results.reduce((n, r) => n + r.skipped, 0),
  };
}

/* The new look (src/lib/newLook) is drawn for the width it finds. Its pages are
   saved as a phone shows them; on a computer they stay hidden until the app,
   there within the second, has drawn them for its own width. */
const WIDE = { width: 1280, height: 900 };
const PHONE = { width: 390, height: 844 };

async function renderWorker(browser: Browser, queue: SiteRoute[]) {
  /*
    Captured with reduced motion on. The header's 3D wordmark skips three.js
    for reduced-motion visitors and keeps its flat flower — which is all the
    captured HTML can hold anyway, since a live canvas does not serialise. With
    motion on, every captured page set up a WebGL scene on the software GPU a
    headless build has, and blocked its main thread for seconds: headings came
    up to 11 s late and Helmet's <head> another 11 s after that, which is how
    captures ended up with the wrong <head>. With it off, the same pages render
    in about a second and write their <head> within 100 ms.
  */
  const page = await browser.newPage({ viewport: WIDE, reducedMotion: "reduce" });
  let skipped = 0;

  /* Never let the capture browser talk to Meta: its events would be attributed
     to 127.0.0.1 and its injected config tags would be captured into the HTML.
     Belt and braces with the strip in clean(). The site's own Meta relay and
     the other reporting endpoints count a fake visit just the same; see
     src/lib/reportingRequests.ts. */
  await page.route(REPORTING_REQUEST, (r) => r.abort());
  const failures: { path: string; reason: string }[] = [];
  let written = 0;
  let delisted = 0;

  /* A single slow Shopify response is enough to leave one route short of its
     <h1> at capture time, which failed the whole build for a page that renders
     perfectly on a second look. Give each route up to three attempts, with a
     longer settle each time, before calling it a real defect. */
  const ATTEMPTS = 2;

  for (let route = queue.shift(); route; route = queue.shift()) {
   if (Date.now() - STARTED > BUDGET_MS) { skipped += 1; continue; }
   let lastError: unknown;
   for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      /*
        Deliberately not "networkidle". Product imagery comes from Shopify's
        CDN, and on any host that cannot reach it those requests never settle,
        so networkidle burns the full timeout on every catalogue route and
        writes nothing. What matters here is that React has mounted and Helmet
        has committed the head — the settle wait and the word count below
        check that directly.
      */
      await page.setViewportSize(inNewLook(route.path) ? PHONE : WIDE);
      const res = await page.goto(`${ORIGIN}${route.path}`, {
        waitUntil: "domcontentloaded",
        timeout: 30_000,
      });
      if (!res || !res.ok()) throw new Error(`HTTP ${res?.status() ?? "no response"}`);

      // Let the router resolve, React mount, and Helmet commit the <head>.
      // state:"attached" on purpose — the default is "visible", and the app's
      // outermost node has no box of its own, so waiting for visibility times
      // out on every route while the DOM underneath is perfectly complete.
      await page.waitForSelector("#root > *", { state: "attached", timeout: 15_000 });
      await page.waitForTimeout(900 * attempt);
      // The <h1> is the marker asserted below; wait for it rather than racing
      // a fixed delay against a slow catalogue response.
      await page
        .waitForSelector("h1", { state: "attached", timeout: 10_000 * attempt })
        .catch(() => {
          /* the assertion below reports it properly */
        });

      // A route that fell through to the catch-all redirect is not a real page.
      // Advertising it in the sitemap while it bounces is the exact defect this
      // pipeline is meant to make impossible, so fail loudly instead.
      const landed = new URL(page.url()).pathname;
      // Exception: a product page bouncing to the listing means Shopify stopped
      // returning that piece between the route list and this capture (a piece
      // unlisted mid-build). The live site already sends it to /jewellery, so
      // it gets the shell and a warning — failing the publish blocked every
      // other change over one delisted ring (tubogas-dome-ring, 25 Oct).
      if (landed === "/jewellery" && /^\/jewellery\/[^/]+$/.test(route.path)) {
        console.warn(`prerender: ${route.path} is no longer listed in Shopify — given the SPA shell`);
        delisted += 1;
        lastError = undefined;
        break;
      }
      if (landed !== route.path) {
        throw new Error(`redirected to ${landed} — route does not resolve`);
      }

      /* Wait for the page to actually resolve rather than trusting a fixed
         delay. A PDP whose Shopify query is still in flight renders a loading
         skeleton that carries robots=noindex — and the word floor below is
         satisfied by the shared header and footer alone, so the skeleton used
         to pass silently. That shipped 47 of 65 product pages as noindex
         "Loading…" HTML while the build reported success. */
      await page
        .waitForFunction(
          () => !document.querySelector('meta[name="robots"][content*="noindex"]'),
          undefined,
          { timeout: 10_000 }
        )
        .catch(() => {
          /* fall through — the assertion below reports it properly */
        });

      /* A collection judged stocked from the bundled catalogue that Shopify has
         since emptied draws its empty state and asks not to be indexed (see
         stockedLandings). Like a piece unlisted mid-build, it gets the shell
         and a warning rather than failing the publish. */
      if (route.path.startsWith("/jewellery/collections/") && (await page.$("[data-empty-collection]"))) {
        console.warn(`prerender: ${route.path} has no pieces in Shopify — given the SPA shell`);
        delisted += 1;
        lastError = undefined;
        break;
      }

      /* The <h1> can land before Helmet has written the page's <head>, which it
         does on an animation frame. Wait until the canonical names this route —
         until then the head is still the shell's. Polled on a timer, not on
         frames: a headless page can go seconds without one. A landing that
         repeats a broader one names that one instead (route.canonical). */
      const expectedCanonical = route.canonical ?? route.path;
      await page
        .waitForFunction(
          (path) => {
            const href = document.querySelector('link[rel="canonical"]')?.getAttribute("href");
            if (!href) return false;
            try {
              return new URL(href, location.origin).pathname.replace(/\/+$/, "") === path.replace(/\/+$/, "");
            } catch {
              return false;
            }
          },
          expectedCanonical,
          { timeout: 10_000 * attempt, polling: 100 },
        )
        .catch(() => {
          /* the assertion below reports it properly */
        });

      const saved = withRoutePreloadsOnly(dropUnusedImagePreloads(clean(await page.content())), route.path);
      const html = inNewLook(route.path) ? programAfter(photographsFirst(saved)) : saved;
      const words = await page.evaluate(() => (document.body.innerText || "").trim().split(/\s+/).filter(Boolean).length);
      if (words < 20) throw new Error(`only ${words} words rendered`);

      /* Assert on real markers, not a word count. A page that still declares
         noindex, or has no h1, is a skeleton we must not write to disk. */
      const shape = await page.evaluate(() => ({
        noindex: !!document.querySelector('meta[name="robots"][content*="noindex"]'),
        h1: document.querySelectorAll("h1").length,
        title: document.title,
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
      }));
      if (shape.noindex) {
        throw new Error(`still noindex after load — captured a skeleton ("${shape.title}")`);
      }
      if (shape.h1 === 0) {
        throw new Error(`no <h1> rendered ("${shape.title}")`);
      }
      const canonicalPath = shape.canonical
        ? new URL(shape.canonical, ORIGIN).pathname.replace(/\/+$/, "")
        : null;
      if (canonicalPath !== expectedCanonical.replace(/\/+$/, "")) {
        throw new Error(
          shape.canonical
            ? `canonical is ${shape.canonical}, not this page — captured before its <head> was written`
            : `no canonical — captured before the page's <head> was written ("${shape.title}")`,
        );
      }

      const file = routeToFile(route.path);
      if (file === SHELL_FILE) {
        capturedHome = html; // written after the run — see SHELL_FILE
      } else {
        mkdirSync(resolve(file, ".."), { recursive: true });
        writeFileSync(file, html, "utf8");
      }
      captured.add(route.path);
      written += 1;
      lastError = undefined;
      break;
    } catch (err) {
      lastError = err;
    }
   }
   if (lastError) {
     failures.push({
       path: route.path,
       reason: lastError instanceof Error ? lastError.message : String(lastError),
     });
   }
  }

  await page.close();
  return { written, failures, skipped };
}

async function main() {
  if (!existsSync(join(DIST, "index.html"))) {
    throw new Error("dist/index.html not found — run `vite build` first");
  }

  const server = spawn(
    "npx",
    ["vite", "preview", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"],
    // Own process group, so the whole npx -> vite tree can be killed; killing
    // only npx left vite running and the build never exited.
    { stdio: "ignore", detached: true },
  );

  try {
    await waitForServer();

    /*
      Two different failures, deliberately treated differently.

      No browser available means this environment cannot prerender at all — a
      build host without Chromium installed, for instance. Failing the build
      there would block every deploy for a step that is an enhancement, so warn
      loudly and ship the SPA exactly as it built. Degraded, not broken.

      A browser that launches but cannot render a route is a real defect, and
      that still fails the build below.
    */
    const launch = (executablePath?: string) =>
      chromium.launch({ ...(executablePath ? { executablePath } : {}), args: ["--no-sandbox"] });

    let browser: Browser;
    try {
      try {
        browser = await launch(EXECUTABLE);
      } catch (first) {
        const found = EXECUTABLE ? undefined : findInstalledChromium();
        if (!found) throw first;
        console.warn(`prerender: pinned Chromium missing, using ${found}`);
        browser = await launch(found);
      }
    } catch (err) {
      console.warn(
        "\nprerender: could not launch a browser, skipping.\n" +
          "  The build is a client-rendered SPA — valid, but crawlers that do not\n" +
          "  execute JavaScript will see an empty shell on every route.\n" +
          "  Install Playwright's Chromium (npx playwright install chromium) or set\n" +
          "  PLAYWRIGHT_CHROMIUM_PATH to enable prerendering here.\n" +
          `  Reason: ${err instanceof Error ? err.message.split("\n")[0] : String(err)}\n`,
      );
      return;
    }
    const routes = await resolveSiteRoutes();
    const { written, failures, skipped } = await renderAll(browser, routes);
    if (skipped) console.warn(`prerender: time budget reached, ${skipped} route(s) left as SPA shell`);
    await browser.close();

    /* A route with no file of its own would be answered with SHELL_FILE, which
       is about to become the homepage — its title, description and canonical.
       Give every such route (skipped by the budget, or failed) a copy of the
       untouched shell instead: degraded, but never claiming to be the homepage. */
    const shell = readFileSync(SHELL_FILE, "utf8");
    let shelled = 0;
    for (const route of routes) {
      const file = routeToFile(route.path);
      if (file === SHELL_FILE || existsSync(file)) continue;
      mkdirSync(resolve(file, ".."), { recursive: true });
      writeFileSync(file, shell, "utf8");
      shelled += 1;
    }
    if (shelled) console.warn(`prerender: ${shelled} route(s) had no capture and were given the SPA shell`);

    /* The product-page redesign under review, /preview/jewellery/<handle>, is
       not pre-built. Without a file of its own the host would answer with the
       homepage, which showed until the app replaced it; the empty shell opens
       straight on the app instead. Removed with the preview. */
    let previews = 0;
    for (const path of captured) {
      const handle = /^\/jewellery\/(?!collections\/)([^/]+)$/.exec(path)?.[1];
      if (!handle) continue;
      const dest = routeToFile(`/preview/jewellery/${handle}`);
      if (existsSync(dest)) continue;
      mkdirSync(resolve(dest, ".."), { recursive: true });
      writeFileSync(dest, shell, "utf8");
      previews += 1;
    }
    if (previews) console.log(`prerender: ${previews} preview page(s) given the SPA shell`);
    /* The homepage file also answers every address with no file of its own,
       above all a piece listed after this Publish: the guard keeps the
       homepage off screen there until the app draws the right page (see
       src/lib/fallbackGuard.ts). */
    if (capturedHome) writeFileSync(SHELL_FILE, withFallbackGuard(capturedHome), "utf8");

    /* Catalogue ads link to /products/<handle>, which had no page of its own:
       the host answered with the homepage and the phone rebuilt the product in
       the browser — the product photo 8.2 s after the tap on weak 4G, against
       5.2 s for the pre-built page. Each captured product page gets a twin at
       that address: the same HTML (its canonical still names the real page),
       plus a first script that moves the address bar there. A copy, not a new
       capture, so it adds nothing to the time budget. See src/lib/productAlias.ts. */
    let aliased = 0;
    for (const path of captured) {
      const twin = productAliasFor(path);
      if (!twin) continue;
      const dest = routeToFile(twin.alias);
      if (existsSync(dest)) continue;
      mkdirSync(resolve(dest, ".."), { recursive: true });
      writeFileSync(dest, withAliasRedirect(readFileSync(routeToFile(path), "utf8"), twin.canonical), "utf8");
      aliased += 1;
    }
    console.log(`prerender: ${aliased} product page(s) also served at /products/<handle>`);

    /* An outfit's old address is the custom outfits page from the first paint, and
       the address bar says so before the pixel or the app read it. */
    if (captured.has(OUTFITS_PAGE)) {
      const page = withAliasRedirect(readFileSync(routeToFile(OUTFITS_PAGE), "utf8"), OUTFITS_PAGE);
      let led = 0;
      for (const address of await outfitAddresses()) {
        const dest = routeToFile(address);
        if (existsSync(dest)) continue;
        mkdirSync(resolve(dest, ".."), { recursive: true });
        writeFileSync(dest, page, "utf8");
        led += 1;
      }
      console.log(`prerender: ${led} old outfit address(es) open ${OUTFITS_PAGE}`);
    }
    rmSync(join(DIST, ".vite"), { recursive: true, force: true }); // build-internal, not for the host

    console.log(`prerendered ${written}/${routes.length} routes`);
    if (failures.length) {
      console.error(`\n${failures.length} route(s) failed:`);
      for (const f of failures) console.error(`  ${f.path} — ${f.reason}`);
      // A silently half-prerendered deploy is worse than an obvious failure:
      // the missed routes fall back to the empty shell without anyone noticing.
      process.exitCode = 1;
    }
  } finally {
    try { if (server.pid) process.kill(-server.pid, "SIGKILL"); } catch { server.kill("SIGKILL"); }
  }
}

main()
  .then(() => process.exit(process.exitCode ?? 0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
