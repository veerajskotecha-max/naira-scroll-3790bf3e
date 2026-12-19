// Shared guard for the "Showpiece" (look c) checks. NOTHING IS WRITTEN ANYWHERE.
//  - tracking, checkout-partner and WhatsApp hosts are refused;
//  - Supabase: GET only;
//  - the shop's Storefront endpoint: catalogue QUERIES go through (read only);
//    every CART operation is answered here, from a made-up cart held in this
//    script, so no cart is ever created or changed at Shopify;
//  - any other request to the shop's own domain (a checkout, a cart link) is refused.
const BLOCK = /fastrr|shiprocket|pickrr|facebook|fbcdn|google-analytics|googletagmanager|doubleclick|clarity\.ms|hotjar|wa\.me|whatsapp/i;
const STOREFRONT = /^https:\/\/nc5eti-gp\.myshopify\.com\/api\/[^/]+\/graphql\.json$/;

function fakeCart() {
  const cart = { id: 'gid://shopify/Cart/PREVIEW-ONLY-NOT-A-REAL-CART', checkoutUrl: 'https://nc5eti-gp.myshopify.com/cart/c/PREVIEW-ONLY-NOT-A-REAL-CART', lines: [] };
  let n = 0;
  const view = () => ({
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.lines.reduce((s, l) => s + l.quantity, 0),
    lines: { edges: cart.lines.map((l) => ({ node: { id: l.id, quantity: l.quantity, attributes: l.attributes, merchandise: { id: l.merchandiseId } } })) },
  });
  const addLines = (lines) => {
    for (const line of lines || []) {
      const size = (line.attributes || []).find((a) => a.key === 'Size');
      const same = cart.lines.find((l) => l.merchandiseId === line.merchandiseId && ((l.attributes.find((a) => a.key === 'Size') || {}).value || '') === ((size || {}).value || ''));
      if (same) same.quantity += line.quantity;
      else cart.lines.push({ id: `gid://shopify/CartLine/preview-${++n}`, merchandiseId: line.merchandiseId, quantity: line.quantity, attributes: line.attributes || [] });
    }
  };
  return {
    answer(query, v) {
      if (/cartCreate\s*\(/.test(query)) { cart.lines = []; addLines(v.input && v.input.lines); return { data: { cartCreate: { cart: view(), userErrors: [] } } }; }
      if (/cartLinesAdd\s*\(/.test(query)) { addLines(v.lines); return { data: { cartLinesAdd: { cart: view(), userErrors: [] } } }; }
      if (/cartLinesUpdate\s*\(/.test(query)) {
        for (const u of v.lines || []) { const l = cart.lines.find((x) => x.id === u.id); if (l) l.quantity = u.quantity; }
        cart.lines = cart.lines.filter((l) => l.quantity > 0);
        return { data: { cartLinesUpdate: { cart: view(), userErrors: [] } } };
      }
      if (/cartLinesRemove\s*\(/.test(query)) { cart.lines = cart.lines.filter((l) => !(v.lineIds || []).includes(l.id)); const c = view(); return { data: { cartLinesRemove: { cart: { id: c.id, checkoutUrl: c.checkoutUrl, totalQuantity: c.totalQuantity }, userErrors: [] } } }; }
      if (/cartDiscountCodesUpdate\s*\(/.test(query)) return { data: { cartDiscountCodesUpdate: { cart: { checkoutUrl: cart.checkoutUrl, discountCodes: [] }, userErrors: [] } } };
      if (/cartAttributesUpdate\s*\(/.test(query)) return { data: { cartAttributesUpdate: { cart: { id: cart.id }, userErrors: [] } } };
      if (/\bcart\s*\(\s*id:/.test(query)) return { data: { cart: view() } };
      return null;
    },
  };
}

async function guard(page, errors, opts = {}) {
  const cart = fakeCart();
  const delay = opts.cartDelay ?? 380;
  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    let host = '';
    try { host = new URL(url).hostname; } catch {}
    if (BLOCK.test(host)) return route.abort();
    if (/supabase\.co/i.test(host) && req.method() !== 'GET') return route.abort();
    if (STOREFRONT.test(url) && req.method() === 'POST') {
      let body = {};
      try { body = JSON.parse(req.postData() || '{}'); } catch {}
      const query = String(body.query || '');
      const made = cart.answer(query, body.variables || {});
      if (made) {
        // About what a phone waits for the shop to answer.
        await new Promise((r) => setTimeout(r, delay));
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(made) });
      }
      if (/mutation/i.test(query)) return route.abort();
      return route.continue();
    }
    if (/myshopify\.com$/i.test(host)) return route.abort();
    if (req.method() === 'POST' && /mutation/i.test(req.postData() || '')) return route.abort();
    return route.continue();
  });
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
}

module.exports = { guard };
