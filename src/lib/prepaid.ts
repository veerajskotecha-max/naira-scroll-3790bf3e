/*
  What paying online saves at checkout, said once for every page that says it.

  The saving is Fastrr's own, not the site's: Fastrr (Shiprocket Checkout)
  takes 5% off when an order is paid online, and books it on the Shopify
  order as a discount titled "PrepaidDiscount" (₹1,099 → ₹1,044.05; first
  seen 26 Oct 2026). The site does nothing to apply it, so it is set and
  changed in Fastrr's settings alone. Change PREPAID_RATE here the day that
  setting changes, or the page promises a saving checkout does not give.

  Fastrr carries one code per order, but its own saving comes on top of a Buy 2
  or Buy 3 code: orders paid online with such a code were charged the price
  after the code, less another 5% (checked on the shop's own orders, 26 Dec
  2026). Cash orders get neither the 5% nor a fee.
*/
export const PREPAID_RATE = 0.05;

/** "Pay online at checkout: extra 5% off" */
export const PREPAID_LINE = `Pay online at checkout: extra ${Math.round(PREPAID_RATE * 100)}% off`;

/** The condition, said where the saving is. */
export const PREPAID_TERMS = "Also on top of a Buy 2 or Buy 3 offer.";
