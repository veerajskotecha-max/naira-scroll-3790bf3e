// NODE_USE_ENV_PROXY=1 node stockcheck.mjs <dist folder | https://shop>   every piece's saved page against Shopify's stock: what can be bought is offered, what cannot is not, and nothing is a pre-order
import fs from 'node:fs';
const from = process.argv[2]; const F = 'S/fast/';
const src = fs.readFileSync(F + 'src/lib/shopify.ts', 'utf8');
const pick = (re) => src.match(re)?.[1];
const domain = pick(/SHOPIFY_(?:STORE_)?(?:PERMANENT_)?DOMAIN\s*=\s*"([^"]+)"/) || pick(/"([a-z0-9-]+\.myshopify\.com)"/), token = pick(/TOKEN\s*=\s*"([^"]+)"/) || pick(/"([0-9a-f]{32})"/), ver = pick(/API_VERSION\s*=\s*"([^"]+)"/) || '2025-07';
const pieces = JSON.parse(fs.readFileSync(F + 'src/data/calm/index.json', 'utf8')).pieces;
const stock = new Map(); let after = null;
do {
  const r = await fetch(`https://${domain}/api/${ver}/graphql.json`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-shopify-storefront-access-token': token }, body: JSON.stringify({ query: `query($a:String){products(first:250,after:$a){nodes{handle availableForSale variants(first:60){nodes{title availableForSale}}} pageInfo{hasNextPage endCursor}}}`, variables: { a: after } }) });
  const j = await r.json(); if (!j.data) { console.log('BROKE', JSON.stringify(j).slice(0, 300)); process.exit(1); }
  j.data.products.nodes.forEach((p) => stock.set(p.handle, p)); after = j.data.products.pageInfo.hasNextPage ? j.data.products.pageInfo.endCursor : null;
} while (after);
const text = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ');
const read = async (h) => { if (!/^http/.test(from)) return fs.readFileSync(`${from}/jewellery/${h}/index.html`, 'utf8'); for (let i = 0; i < 3; i++) { const r = await fetch(`${from}/jewellery/${h}?s=${Date.now()}`); if (r.ok) return r.text(); } return ''; };
const wrong = [], count = {}; const q = [...pieces];
await Promise.all(Array.from({ length: 8 }, async () => { for (let p; (p = q.shift()); ) {
  const s = stock.get(p.handle); const html = await read(p.handle); const t = text(html);
  const foot = t.match(/(Ask when it is back|Pre-order|Add to bag|Choose your size|Choose your colour|Choose size)/)?.[1] || '-';
  const ld = html.match(/schema\.org\/(InStock|OutOfStock|PreOrder)/)?.[1] || '-';
  const can = s ? s.availableForSale : null; const offered = /Add to bag|Choose/.test(foot);
  const key = `${can === null ? 'not in the shop' : can ? 'in stock' : 'sold out'} -> ${foot}, ${ld}`; count[key] = (count[key] || 0) + 1;
  const bad = []; if (can !== null && can !== offered) bad.push(`shop says ${can}, page ${foot}`); if (can !== null && (ld === 'InStock') !== can) bad.push('search data ' + ld); if (/pre-?order/i.test(t)) bad.push('says pre-order: ' + t.match(/.{30}pre-?order.{20}/i)?.[0]); if (/within (2|two) weeks/i.test(t)) bad.push('2 weeks');
  if (bad.length) wrong.push([p.handle, ...bad].join(' | '));
} }));
console.log(count); console.log(wrong.length ? wrong.join('\n') : `all ${pieces.length} right`);
const lists = ['', '/collections/earrings', '/collections/necklaces', '/collections/bracelets', '/collections/rings'];
for (const l of lists) { const h = /^http/.test(from) ? await (await fetch(`${from}/jewellery${l}?s=${Date.now()}`)).text() : fs.readFileSync(`${from}/jewellery${l}/index.html`, 'utf8'); const t = text(h); console.log('list', l || '/', 'pre-order', (t.match(/pre-?order/gi) || []).length, '2 weeks', (t.match(/2 weeks/g) || []).length, 'sold out', (t.match(/Sold out/g) || []).length); }
