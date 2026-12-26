/*
  The built calm trial as one page and its photos, ready for the private link:  node pack3.cjs <folder>  ->  <folder>/ and <folder>.json
  The page's code and its lettering sit inside index.html (a framed page may refuse to load fonts from files); the photos stay files.
*/
const fs = require("fs");
const path = require("path");
const from = path.join(__dirname, process.env.FROM || "dist-calm");
const to = path.join(__dirname, process.argv[2] || "page-v4");
fs.mkdirSync(path.join(to, "p"), { recursive: true });
const uri = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(from, file)).toString("base64")}`;
let html = fs.readFileSync(path.join(from, "index.html"), "utf8");
let js = "";
html = html.replace(/\s*<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/, (_, f) => ((js = fs.readFileSync(path.join(from, f), "utf8")), ""));
html = html.replace(/\s*<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/, (_, f) => `\n<style>\n${fs.readFileSync(path.join(from, f), "utf8").trim()}\n</style>`);
html = html.replace(/url\("?\.\/fonts\/([\w-]+\.woff2)"?\)/g, (_, f) => `url("${uri(`fonts/${f}`, "font/woff2")}")`);
js = js.replace(/<\/script/gi, "<\\/script");
html = html.replace("</body>", () => `<script type="module">\n${js}\n</script>\n</body>`);
/* INLINE=a.webp,b.webp: these photos go inside the page (the private link holds 512 files at most, those of earlier versions included). */
(process.env.INLINE || "").split(",").filter(Boolean).forEach((f) => (html = html.replaceAll(`p/${f}`, uri(`p/${f}`, "image/webp"))));
/* AS=gift-box.webp:chain-velvet.webp: this photo goes out under the name of one that no page uses any more (same reason; older versions keep their own copy). */
const as = Object.fromEntries((process.env.AS || "").split(",").filter(Boolean).map((x) => x.split(":")));
Object.entries(as).forEach(([f, name]) => {
  if (html.includes(`p/${name}`)) throw new Error(`${name} is in use`);
  html = html.replaceAll(`p/${f}`, `p/${name}`);
});
const source = (name) => Object.keys(as).find((f) => as[f] === name) || name;
const used = [...new Set([...html.matchAll(/p\/([a-z0-9-]+\.webp)/g)].map((m) => m[1]))].sort();
used.forEach((f) => fs.copyFileSync(path.join(from, "p", source(f)), path.join(to, "p", f)));
fs.writeFileSync(path.join(to, "index.html"), html);
fs.writeFileSync(`${to}.json`, JSON.stringify([{ as: "index.html", path: path.join(to, "index.html") }, ...used.map((f) => ({ as: `p/${f}`, path: path.join(to, "p", f) }))]));
const left = html.match(/\.\/(assets|fonts)\/[^"')]+/g);
const size = used.reduce((n, f) => n + fs.statSync(path.join(to, "p", f)).size, 0);
const all = fs.readdirSync(path.join(from, "p"));
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB, ${used.length} photos ${(size / 1048576).toFixed(1)} MB${left ? `, STILL POINTS AT ${left}` : ""}; built but not used: ${all.filter((f) => !used.includes(as[f] || f)).join(" ") || "none"}`);
