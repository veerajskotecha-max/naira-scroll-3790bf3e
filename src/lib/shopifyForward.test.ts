import { describe, expect, it } from "vitest";
import { shopifyForwardTarget } from "./shopifyForward";

describe("shopifyForwardTarget", () => {
  /* The bug: Shopify's "View your order" link points at nairaflore.com, which
     had no route for it, so a customer who had just paid saw "Coming Soon".
     The token and the ?key= are what let Shopify show them their order, so
     both must survive the hop untouched. */
  it("forwards the order-status link Clarity caught, path and key intact", () => {
    expect(
      shopifyForwardTarget("/68096065698/orders/d44e6de89d8a0fdb44dbf7e7825f90b7/authenticate", "?key=abc123"),
    ).toBe("https://payments.nairaflore.com/68096065698/orders/d44e6de89d8a0fdb44dbf7e7825f90b7/authenticate?key=abc123");
  });

  it("forwards other Shopify pages under the store id, not just orders", () => {
    expect(shopifyForwardTarget("/68096065698/invoices/xyz")).toBe(
      "https://payments.nairaflore.com/68096065698/invoices/xyz",
    );
  });

  /* "Find my order" ended on "Coming soon" too: Shopify's sign-in leads over an
     address of ours. All that may and may not be passed on from there is in
     shopifySignIn.test.ts. */
  it("forwards the stop on the way to Shopify's sign-in to where Shopify says", () => {
    const start = "/services/login_with_shop/buyer/start";
    const signIn = "https://shopify.com/authentication/68096065698/oauth/authorize?client_id=x&redirect_uri=https%3A%2F%2Fshopify.com%2Fy";
    expect(shopifyForwardTarget(start, `?code_challenge=abc&ctx=x&return_to=${encodeURIComponent(signIn)}`)).toBe(signIn);
    expect(shopifyForwardTarget(start, "?return_to=https%3A%2F%2Fevil.example%2F")).toBeNull();
    expect(shopifyForwardTarget(start)).toBeNull();
  });

  /* Everything else that misses a route is genuinely missing and must still
     reach the Coming Soon page, not be thrown at Shopify. */
  it.each([
    "/the-glolden-hour",
    "/category=Bracelets",
    "/jewellery/orders/x",
    "/12345/orders/x",   // too short to be a Shopify store id
    "/",
  ])("leaves %s to the Coming Soon page", (path) => {
    expect(shopifyForwardTarget(path)).toBeNull();
  });
});
