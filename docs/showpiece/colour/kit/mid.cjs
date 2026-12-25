/* node mid.cjs <out> <w> <h> <handle>   the moments in between: every flood of colour, stopped at a third and at two thirds */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const [out, w, h, handle] = process.argv.slice(2);
const [W, H] = [+w, +h];

const stopped = () => {
  window.madeNow = [];
  const was = Element.prototype.animate;
  Element.prototype.animate = function (...a) {
    const r = was.apply(this, a);
    r.pause();
    window.madeNow.push([r, typeof a[1] === "number" ? a[1] : a[1].duration + (a[1].delay || 0)]);
    return r;
  };
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const shots = [];
  const errors = [];
  const open = async (y) => {
    const p = await c.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(`http://127.0.0.1:4811/#${handle}`);
    await p.waitForSelector(".cl-stage[data-awake]");
    await p.waitForTimeout(2600);
    if (y) {
      await p.evaluate((v) => window.scrollTo(0, v), y * H);
      await p.waitForTimeout(1300);
    }
    return p;
  };
  /* Stops every animation the moment it is made, at a share of its length. */
  const at = async (p, name, act, shares) => {
    await p.evaluate(stopped);
    await act(p);
    await p.waitForTimeout(500);
    for (const s of shares) {
      await p.evaluate((k) => window.madeNow.forEach(([r, d]) => (r.currentTime = d * k)), s);
      await p.waitForTimeout(120);
      const f = `${out}/${name}-${s}.jpg`;
      await p.screenshot({ path: f, type: "jpeg", quality: 90 });
      shots.push(f);
    }
    await p.close();
  };
  const S = [0.22, 0.5, 0.78];
  const jobs = [
    async () => {
      const p = await open(0);
      const n = await p.$$(".cl-stone");
      if (n.length) await at(p, "1-colour", () => n[1].tap(), S);
      else await p.close();
    },
    async () => {
      const p = await open(1.95);
      await at(p, "2-pick", (q) => q.evaluate(() => document.querySelector(".cl-slot:not([data-own]) [data-now] .cl-slide__take").click()), S);
    },
    async () => {
      const p = await open(0);
      await at(p, "3-photo", (q) => q.touchscreen.tap(W * 0.6, H * 0.45), S);
    },
    async () => {
      const p = await open(0);
      await p.tap(".cl-head__btn");
      await p.waitForTimeout(900);
      await at(p, "4-page", async (q) => (await q.$$(".trial-list li button"))[3].tap(), S);
    },
  ];
  const work = async () => {
    while (jobs.length) await jobs.shift()();
  };
  await Promise.all([work(), work(), work()]);
  await b.close();
  shots.sort();
  execFileSync("python3", ["sheet.py", `${out}.jpg`, "6", "0.42", ...shots], { stdio: "inherit" });
  console.log(errors.length ? errors.join("\n") : "no errors");
})();
