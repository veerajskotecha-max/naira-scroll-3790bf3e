/* node set/rupee.cjs <out.png> : the drawn rupee sign next to the brand serif's own letters. */
const fs = require("fs");
const { chromium } = require("playwright");
const font = fs.readFileSync("app2/public/fonts/Velista.woff2").toString("base64");
const forms = {
  a: "M52 1429H1012V1410H640C800 1370 876 1250 884 1098H1012V1079H884C872 866 712 742 400 728L948 60Q980 22 1040 19V0H700V19Q800 22 760 74L236 713V728H330C590 728 732 862 736 1079H52V1098H736C730 1290 590 1410 330 1410H52Z",
  b: "M60 1429H1000V1410H668Q858 1330 876 1098H1000V1079H877Q872 736 452 716L916 92Q966 24 1062 19V0H644V19Q776 24 726 92L262 716V735H340Q724 735 727 1079H60V1098H726Q716 1410 340 1410H60Z",
  c: "M60 1429H980L1002 1300H983Q960 1410 800 1410H690Q862 1326 876 1098H1000V1079H877Q870 740 470 716L930 96Q984 24 1080 19V0H650V19Q776 24 726 92L262 716V735H340Q724 735 727 1079H60V1098H726Q716 1410 340 1410H60Z",
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 2 });
  const sign = (d) => `<svg viewBox="0 0 1130 1429" style="height:.698em;width:${(1130 / 2048).toFixed(4)}em;overflow:visible"><path transform="matrix(1 0 0 -1 0 1429)" d="${d}" fill="currentColor" fill-rule="evenodd"/></svg>`;
  await p.setContent(`<style>@font-face{font-family:V;src:url(data:font/woff2;base64,${font})}body{margin:20px;background:#1C2A4E;color:#FBF3EC;font-family:V;font-variant-ligatures:none}div{margin:14px 0 26px;white-space:nowrap}</style>
  ${Object.entries(forms).map(([k, d]) => `<div style="font-size:150px;line-height:1">${sign(d)}719 RP7F</div><div style="font-size:69px;line-height:1">${sign(d)}719 LESS &nbsp; <span style="font-size:44px">${sign(d)}1,238 LESS</span></div>`).join("")}`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({ path: process.argv[2] });
  await b.close();
})();
