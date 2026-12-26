/* node -r ./r6/full.cjs <script> …   the clock of every page the script opens never runs faster than a good phone draws: this computer has no drawing chip, and the page would otherwise give the lamp up as too slow */
const pw = require("playwright");
const launch = pw.chromium.launch.bind(pw.chromium);
const steady = () => {
  const r = window.requestAnimationFrame.bind(window);
  let last = 0;
  let now = 0;
  window.requestAnimationFrame = (f) =>
    r((t) => {
      if (t !== last) {
        now += Math.min(16.7, last ? t - last : 16.7);
        last = t;
      }
      f(now);
    });
};
pw.chromium.launch = async (...a) => {
  const b = await launch(...a);
  const make = b.newContext.bind(b);
  b.newContext = async (...x) => {
    const c = await make(...x);
    await c.addInitScript(steady);
    return c;
  };
  return b;
};
