// A phone-size page recorded at twice the pixels. The recorder only captures at
// one pixel per CSS pixel, so the screen is made 780 wide and the page is told
// its width is 390: the layout is the phone's, drawn at double size, as on a
// real phone. Photos are asked for at double width to match. Read only.
const W = 390, H = 844, K = 2;
async function phone2x(page) {
  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    if (req.resourceType() === 'document' && /^http:\/\/127\.0\.0\.1:8098\//.test(url)) {
      const response = await route.fetch();
      const body = (await response.text()).replace(/<meta name="viewport"[^>]*>/i, `<meta name="viewport" content="width=${W}" />`);
      return route.fulfill({ response, body });
    }
    if (/^https:\/\/cdn\.shopify\.com\//.test(url) && /[?&]width=\d+/.test(url)) {
      return route.fallback({ url: url.replace(/([?&]width=)(\d+)/, (_, a, n) => a + Math.min(2048, Number(n) * K)) });
    }
    return route.fallback();
  });
}
const context2x = { viewport: { width: W * K, height: H * K }, deviceScaleFactor: 1, isMobile: true, hasTouch: true };
module.exports = { phone2x, context2x, W, H, K };
