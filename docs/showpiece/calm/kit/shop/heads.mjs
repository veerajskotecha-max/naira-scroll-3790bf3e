// node ship/heads.mjs   every saved page: today's shop (repairs2/dist) against the new look (ship/dist)
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const S = 'S/', A = S + 'repairs2/dist', B = S + 'ship/dist';
const list = (d, at = '') => fs.readdirSync(path.join(d, at), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (at === '' && ['assets', 'fonts', 'lovable-uploads', 'images'].includes(e.name) ? [] : list(d, path.join(at, e.name))) : e.name.endsWith('.html') ? [path.join(at, e.name)] : []));
const a = new Set(list(A)), b = new Set(list(B));
console.log('pages', a.size, b.size, '| missing', [...a].filter((x) => !b.has(x)).slice(0, 10), '| new', [...b].filter((x) => !a.has(x)).slice(0, 10));
const read = (d, f) => { const h = fs.readFileSync(path.join(d, f), 'utf8'); const head = h.slice(0, h.indexOf('</head>')); const tags = {}; for (const m of head.matchAll(/<(meta|link|title)\b([^>]*)>([^<]*)/g)) { const at = Object.fromEntries([...m[2].matchAll(/([\w:-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]])); if (m[1] === 'title') tags.title = m[3]; else if (m[1] === 'meta' && (at.name || at.property)) tags[at.name || at.property] = at.content; else if (at.rel === 'canonical') tags.canonical = at.href; } const ld = [...h.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.stringify(JSON.parse(m[1])).replace(/"priceValidUntil":"[^"]*",?/g, ''); } catch { return 'BROKEN ' + m[1].slice(0, 80); } }).sort(); const body = h.slice(h.indexOf('<div id="root"')); const text = body.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); return { h, tags, ld, h1: (body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), links: new Set([...body.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1])), words: text.split(' ').length, kb: Math.round(zlib.gzipSync(h).length / 1024), raw: Math.round(h.length / 1024) }; };
const kinds = { list: /^jewellery(\/collections\/.*)?\/index\.html$|^jewellery\.html$/, piece: /^jewellery\/(?!collections)[^/]+\/index\.html$/, hop: /^products?\//, other: /./ };
const sum = {}; const diff = {}; const out = [];
for (const f of [...b].filter((x) => a.has(x))) {
  const kind = Object.keys(kinds).find((k) => kinds[k].test(f)); const [o, n] = [read(A, f), read(B, f)]; const s = (sum[kind] ||= { n: 0, kbOld: 0, kbNew: 0, rawNew: 0, wordsOld: 0, wordsNew: 0, most: 0 }); s.n++; s.kbOld += o.kb; s.kbNew += n.kb; s.rawNew += n.raw; s.wordsOld += o.words; s.wordsNew += n.words; s.most = Math.max(s.most, n.kb);
  for (const k of new Set([...Object.keys(o.tags), ...Object.keys(n.tags)])) if (o.tags[k] !== n.tags[k]) { (diff[`${kind} ${k}`] ||= []).push([f, o.tags[k], n.tags[k]]); }
  if (o.ld.join() !== n.ld.join()) (diff[`${kind} ld+json`] ||= []).push([f, o.ld.find((x) => !n.ld.includes(x))?.slice(0, 260), n.ld.find((x) => !o.ld.includes(x))?.slice(0, 260)]);
  if ((o.h1 || '').toLowerCase() !== (n.h1 || '').toLowerCase()) (diff[`${kind} h1`] ||= []).push([f, o.h1, n.h1]);
  const lost = [...o.links].filter((l) => !n.links.has(l)); if (lost.length) (diff[`${kind} links gone`] ||= []).push([f, lost.length, lost.slice(0, 12).join(' ')]);
  if (/noindex/.test(n.tags.robots || '') && !/noindex/.test(o.tags.robots || '')) out.push(['NOINDEX', f]); if (n.ld.some((x) => x.startsWith('BROKEN'))) out.push(['BROKEN LD', f]);
}
for (const [k, s] of Object.entries(sum)) console.log(k, s.n, 'pages | sent', Math.round(s.kbOld / s.n), '->', Math.round(s.kbNew / s.n), 'KB (most', s.most + ') | written', Math.round(s.rawNew / s.n), 'KB | words', Math.round(s.wordsOld / s.n), '->', Math.round(s.wordsNew / s.n));
for (const [k, v] of Object.entries(diff)) { console.log(`\n${k}: differs on ${v.length}`); for (const x of v.slice(0, 3)) console.log('   ', JSON.stringify(x).slice(0, 560)); }
console.log(out.slice(0, 20));
