/* node -r ./r7/swift.cjs <script> …   for the tests written before the poster: it ends as soon as it is there, and she stands in the strips' place as they expect it */
const pw = require("playwright");
const launch = pw.chromium.launch.bind(pw.chromium);
const swift = () => {
  new MutationObserver(() => {
    const c = document.querySelector('.cl[data-poster="stands"] .cl-worn__move');
    if (c) setTimeout(() => document.querySelector('.cl[data-poster="stands"]') && c.click(), 0);
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-poster"] });
};
pw.chromium.launch = async (...a) => {
  const b = await launch(...a);
  const make = b.newContext.bind(b);
  b.newContext = async (...x) => {
    const c = await make(...x);
    await c.addInitScript(swift);
    return c;
  };
  return b;
};
