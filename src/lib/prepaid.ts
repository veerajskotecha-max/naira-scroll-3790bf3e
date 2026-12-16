/*
  What paying online saves at checkout, said once for every page that says it.

  The saving is Fastrr's own, not the site's: Fastrr (Shiprocket Checkout)
  takes 5% off when an order is paid online, and books it on the Shopify
  order as a discount titled "PrepaidDiscount" (₹1,099 → ₹1,044.05; first
  seen 26 Oct 2026). The site does nothing to apply it, so it is set and
  changed in Fastrr's settings alone. Change PREPAID_RATE here the day that
  setting changes, or the page promises a saving checkout does not give.

  Fastrr carries one discount per order. An order that already carries a code
  (BUY2, BUY3, NAIRA10) gets that code and not the 5%: no order in Shopify has
  both. So the saving is promised as "extra", on top of the price a piece
  sells at, with that condition said beside it.
*/
export const PREPAID_RATE = 0.05;

/** "Pay online at checkout: extra 5% off" */
export const PREPAID_LINE = `Pay online at checkout: extra ${Math.round(PREPAID_RATE * 100)}% off`;

/** The condition, said where the saving is. */
export const PREPAID_TERMS = "Not added to a Buy 2 or Buy 3 offer or another code.";
