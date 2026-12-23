// Serves one built copy of the shop (its dist folder) on this machine only, the way a host does: a path's own index.html, gzip for text, long caching for hashed files.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const [dir, port] = [path.resolve(process.argv[2]), Number(process.argv[3])];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml', '.mp4': 'video/mp4' };
const zipped = new Map();
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = path.join(dir, p);
  if (!file.startsWith(dir)) { res.writeHead(403); return res.end(); }
  if (!path.extname(p)) file = path.join(file, 'index.html');
  let status = 200;
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { if (path.extname(p)) { res.writeHead(404); return res.end(); } file = path.join(dir, 'index.html'); }
  const ext = path.extname(file); const text = /\.(html|js|css|json|svg|txt|xml)$/.test(ext);
  const head = { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': /\/assets\//.test(p) ? 'public, max-age=31536000, immutable' : 'no-cache' };
  if (text && /gzip/.test(req.headers['accept-encoding'] || '')) {
    if (!zipped.has(file)) zipped.set(file, zlib.gzipSync(fs.readFileSync(file), { level: 9 }));
    res.writeHead(status, { ...head, 'content-encoding': 'gzip' }); return res.end(zipped.get(file));
  }
  res.writeHead(status, head); fs.createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log('serving', dir, 'on', port));
