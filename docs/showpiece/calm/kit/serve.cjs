// Small static server for the trial: node serve.cjs <folder> <port>
const http = require("http"), fs = require("fs"), path = require("path");
const [root, port] = [path.resolve(process.argv[2]), +process.argv[3]];
const T = { html: "text/html", js: "text/javascript", css: "text/css", webp: "image/webp", woff2: "font/woff2", json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg" };
http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  /* Words travel packed, as from any real host. */
  const pack = /\.(html|js|css|json|svg)$/.test(f) && /gzip/.test(q.headers["accept-encoding"] || "");
  r.writeHead(200, { "content-type": T[f.split(".").pop()] || "application/octet-stream", "cache-control": /\.(webp|woff2)$/.test(f) ? "max-age=120" : "no-store", ...(pack ? { "content-encoding": "gzip" } : {}) });
  pack ? r.end(require("zlib").gzipSync(fs.readFileSync(f))) : fs.createReadStream(f).pipe(r);
}).listen(port, "127.0.0.1", () => console.log("up", port));
