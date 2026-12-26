/*
  pack.cjs: the built trial as one page and its photos, ready for a private page.
  The page's code and its lettering sit inside index.html (a framed page may refuse to load fonts from files); the photos stay files.
  The stone has to read its photos, which a framed page may refuse as well, so they are also written as scripts: g/<piece>.js.
  Usage: node pack.cjs [folder]  ->  page/ and page.json, the list of what to send
*/
const fs = require("fs");
const path = require("path");
const from = path.join(__dirname, process.env.FROM || "dist");
const to = path.join(__dirname, process.argv[2] || "page");
["p", "g"].forEach((d) => fs.mkdirSync(path.join(to, d), { recursive: true }));
const uri = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(from, file)).toString("base64")}`;
let html = fs.readFileSync(path.join(from, "index.html"), "utf8");
let js = "";
html = html.replace(/\s*<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/, (_, f) => ((js = fs.readFileSync(path.join(from, f), "utf8")), ""));
html = html.replace(/\s*<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/, (_, f) => `\n<style>\n${fs.readFileSync(path.join(from, f), "utf8").trim()}\n</style>`);
html = html.replace(/\s*<link rel="preload" as="font"[^>]*>/, "").replace(/url\("?\.\/fonts\/([\w-]+\.woff2)"?\)/g, (_, f) => `url("${uri(`fonts/${f}`, "font/woff2")}")`);
js = js.replace(/<\/script/gi, "<\\/script");
html = html.replace("</body>", () => `<script type="module">\n${js}\n</script>\n</body>`);
const used = [...new Set([...js.matchAll(/p\/([a-z0-9-]+\.webp)/g)].map((m) => m[1]))];
used.forEach((f) => fs.copyFileSync(path.join(from, "p", f), path.join(to, "p", f)));
fs.writeFileSync(path.join(to, "index.html"), html);
/* Each piece gets the photos gem.ts asks for, and no other: her, its close-up, and for a mirror its own light. How the facets face is a file of its own: six colours share one. */
const data = JSON.parse(fs.readFileSync(path.join(__dirname, "app2/src/colour.json"), "utf8"));
const pages = (Array.isArray(data) ? data : data.pieces).filter((p) => p.jewel);
const stones = pages.map((p) => p.key || p.handle);
pages.forEach((p, i) => {
  const { face, skin } = p.jewel.door;
  const asks = [p.her.on, p.jewel.src, skin ? face : undefined].filter(Boolean);
  fs.writeFileSync(path.join(to, "g", `${stones[i]}.js`), `Object.assign(window.photosOf??={},${JSON.stringify(Object.fromEntries(asks.map((n) => [n, uri(n, "image/webp")])))});\n`);
});
const maps = [...new Set(pages.map((p) => p.jewel.light?.map).filter(Boolean))].map((n) => ({ n, key: n.replace(/^p\/|\.webp$/g, "") }));
maps.forEach(({ n, key }) => fs.writeFileSync(path.join(to, "g", `${key}.js`), `Object.assign(window.photosOf??={},${JSON.stringify({ [n]: uri(n, "image/webp") })});\n`));
stones.push(...maps.map((m) => m.key));
fs.writeFileSync(`${to}.json`, JSON.stringify([{ as: "index.html", path: path.join(to, "index.html") }, ...used.sort().map((f) => ({ as: `p/${f}`, path: path.join(to, "p", f) })), ...stones.map((k) => ({ as: `g/${k}.js`, path: path.join(to, "g", `${k}.js`) }))]));
const left = html.match(/\.\/(assets|fonts)\/[^"')]+/g);
const size = used.reduce((n, f) => n + fs.statSync(path.join(to, "p", f)).size, 0);
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB, ${used.length} photos ${(size / 1048576).toFixed(1)} MB, ${stones.length} stones${left ? `, STILL POINTS AT ${left}` : ""}`);
