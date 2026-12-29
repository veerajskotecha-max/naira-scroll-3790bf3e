import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { withFallbackGuard } from "./fallbackGuard";
import { shopifyForwardTarget } from "./shopifyForward";
import { goToSignIn, isSignInStart, SHOP_ID } from "./shopifySignIn";

/*
  "Find my order" ended on our own "Coming soon": on the way to its sign-in
  Shopify sends the tab to an address on this domain, which has to pass it on to
  ?return_to=. That is written down twice, in the app and in the first script of
  the homepage's file, so every address here goes through both.
*/
const START = "/services/login_with_shop/buyer/start";
const SIGN_IN = `https://shopify.com/authentication/${SHOP_ID}/`;
/* As long as Shopify's own (about 1,700 characters) and as nested, with made-up values: an address in an address, a % that was itself encoded. */
const RETURN_TO =
  `${SIGN_IN}oauth/authorize?client_id=00000000-0000-4000-8000-000000000000&locale=en-IN&nonce=11111111-1111-4111-8111-111111111111` +
  `&redirect_uri=https%3A%2F%2Fshopify.com%2F${SHOP_ID}%2Faccount%2Fcallback%3Fsource%3Dcore&region_country=IN&response_type=code` +
  `&scope=openid+email+customer-account-api%3Afull&state=${"aB3_-".repeat(265)}&again=50%2525%20off%26more%3D1`;
const to = (address: string) => `?code_challenge=abc&ctx=x.y%2Bz&return_to=${encodeURIComponent(address)}`;

const FIRST_SCRIPT = withFallbackGuard('<head><meta charset="UTF-8"></head>').match(/<script>(.*?)<\/script>/)![1];
const WAYS = {
  "the first script of the homepage's file": () => void new Function(FIRST_SCRIPT)(),
  "the app": () => {
    // As CatchAll does it.
    const target = shopifyForwardTarget(window.location.pathname, window.location.search);
    if (target && isSignInStart(window.location.pathname)) goToSignIn(target);
  },
};
type Way = keyof typeof WAYS;
const EACH = Object.keys(WAYS) as Way[];

const real = {
  location: window.location,
  sessionStorage: Object.getOwnPropertyDescriptor(window, "sessionStorage")!,
};
let sentTo: string[] = [];
/** The tab arrives at an address of ours, and what is there runs. Where is it sent? */
const arrive = (ways: readonly Way[], search: string, { path = START, from = "" } = {}): string[] => {
  sentTo = [];
  const location = { origin: "https://nairaflore.com", pathname: path, search, replace: (address: string) => void sentTo.push(address) };
  Object.defineProperty(window, "location", { value: location, configurable: true, writable: true });
  Object.defineProperty(document, "referrer", { value: from, configurable: true });
  delete window.__nairaSentOn; // a new page, which knows nothing of the last
  ways.forEach((way) => WAYS[way]());
  return sentTo;
};

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-29T10:00:00Z") });
  sessionStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  Object.defineProperty(window, "location", { value: real.location, configurable: true, writable: true });
  Object.defineProperty(window, "sessionStorage", real.sessionStorage);
  Reflect.deleteProperty(document, "referrer");
  delete window.__nairaSentOn;
  document.documentElement.removeAttribute("data-nf-fallback");
});

describe.each(EACH)("a tab on its way to Shopify's sign-in, passed on by %s", (way) => {
  it("goes to return_to exactly as Shopify wrote it", () => {
    expect(arrive([way], to(RETURN_TO))).toEqual([RETURN_TO]);
    // The other way of writing an address into a query.
    expect(arrive([way], `?${new URLSearchParams({ ctx: "a b", return_to: RETURN_TO })}`)).toEqual([RETURN_TO]);
  });

  it.each([
    ["with a slash at the end of ours", RETURN_TO, `${START}/`],
    ["with a fragment", `${RETURN_TO}#sign-in`],
    ["to another page of the sign-in", `${SIGN_IN}login?locale=en`],
    ["with dots that stay inside the sign-in", `${SIGN_IN}oauth/../login`],
  ])("goes on %s", (_, address, path = START) => {
    expect(arrive([way], to(address), { path })).toEqual([address]);
  });

  /* Anyone can write a link to our address. It leads to Shopify's sign-in for this shop, or nowhere. */
  it.each([
    ["a host that only begins like Shopify's", `https://shopify.com.evil.example/authentication/${SHOP_ID}/oauth`],
    ["another host with the address in its query", `https://evil.example/?x=shopify.com/authentication/${SHOP_ID}/`],
    ["another host with the address in its path", `https://evil.example/https://shopify.com/authentication/${SHOP_ID}/`],
    ["no protocol", `//shopify.com/authentication/${SHOP_ID}/oauth`],
    ["no host", `/authentication/${SHOP_ID}/oauth`],
    ["Shopify's host as a user name", `https://shopify.com@evil.example/authentication/${SHOP_ID}/oauth`],
    ["a user name", `https://someone@shopify.com/authentication/${SHOP_ID}/oauth`],
    ["a user name and a password", `https://someone:secret@shopify.com/authentication/${SHOP_ID}/oauth`],
    ["a port", `https://shopify.com:8443/authentication/${SHOP_ID}/oauth`],
    ["even the usual port", `https://shopify.com:443/authentication/${SHOP_ID}/oauth`],
    ["a part of Shopify's host", `https://accounts.shopify.com/authentication/${SHOP_ID}/oauth`],
    ["http", `http://shopify.com/authentication/${SHOP_ID}/oauth`],
    ["a script", "javascript:alert(1)"],
    ["a script with the address behind it", `javascript:alert(1)//${SIGN_IN}`],
    ["a page in the address itself", `data:text/html,${SIGN_IN}`],
    ["slashes the wrong way round", `https:\\\\shopify.com\\authentication\\${SHOP_ID}\\oauth`],
    ["a slash too few", `https:/shopify.com/authentication/${SHOP_ID}/oauth`],
    ["a space before it", ` ${RETURN_TO}`],
    ["another shop", "https://shopify.com/authentication/12345678901/oauth/authorize"],
    ["another shop whose number begins with ours", `https://shopify.com/authentication/${SHOP_ID}1/oauth`],
    ["our number and nothing after it", `https://shopify.com/authentication/${SHOP_ID}`],
    ["another part of Shopify", `https://shopify.com/${SHOP_ID}/account`],
    ["dots that lead out of the sign-in", `${SIGN_IN}../../x`],
    ["dots that lead to another shop", `${SIGN_IN}../12345678901/oauth`],
    ["encoded dots", `${SIGN_IN}%2e%2e/.%2E/x`],
    ["dots with slashes the wrong way round", `${SIGN_IN}..\\..\\x`],
    ["dots with a line break in them", `${SIGN_IN}.\n./.\n./x`],
    ["an address encoded once too often", encodeURIComponent(RETURN_TO)],
    ["nothing", ""],
  ])("does not go on to %s", (_, address) => {
    expect(arrive([way], to(address))).toEqual([]);
    expect(shopifyForwardTarget(START, to(address))).toBeNull();
  });

  it.each([
    ["it is missing", "?code_challenge=abc&ctx=x"],
    ["there is no query", ""],
    ["it is there twice", `${to(RETURN_TO)}&return_to=${encodeURIComponent(RETURN_TO)}`],
    ["a second one leads elsewhere", `${to(RETURN_TO)}&return_to=https%3A%2F%2Fevil.example%2F`],
    ["it has another name", to(RETURN_TO).replace("return_to", "return_to[]")],
  ])("does not go on when %s", (_, search) => {
    expect(arrive([way], search)).toEqual([]);
    expect(shopifyForwardTarget(START, search)).toBeNull();
  });

  it.each([
    "/",
    "/track-order",
    "/services/login_with_shop/buyer",
    "/services/login_with_shop/buyer/starts",
    "/services/login_with_shop/buyer/start/again",
    "/services/login_with_shop/buyer/start//",
    "/services/login_with_shop/Buyer/start",
    "/x/services/login_with_shop/buyer/start",
    "/jewellery/services/login_with_shop/buyer/start",
  ])("does not go on from %s", (path) => {
    expect(arrive([way], to(RETURN_TO), { path })).toEqual([]);
    expect(shopifyForwardTarget(path, to(RETURN_TO))).toBeNull();
  });
});

/*
  Should Shopify ever answer the sign-in with the way back to us, the tab would
  go round and round by itself, and nothing on the screen would ever stay.
*/
describe.each([...EACH.map((way) => [way, [way]] as const), ["both, first the script and then the app", EACH] as const])(
  "a tab that Shopify keeps sending back, passed on by %s",
  (_, ways) => {
    it("is sent on twice within a minute, and then stays on Track your order", () => {
      const round = () => {
        vi.advanceTimersByTime(1500);
        return arrive(ways, to(RETURN_TO));
      };
      expect([round(), round(), round(), round()]).toEqual([[RETURN_TO], [RETURN_TO], ["/track-order"], ["/track-order"]]);
      // A minute after the first time it may go on again: the times it was kept here do not count.
      vi.advanceTimersByTime(60_000 - 4 * 1500);
      expect(round()).toEqual([RETURN_TO]);
    });

    it("may ask again after a minute as often as she likes", () => {
      for (let i = 0; i < 5; i++) {
        vi.advanceTimersByTime(31_000);
        expect(arrive(ways, to(RETURN_TO))).toEqual([RETURN_TO]);
      }
    });

    it("is not held up by a clock that was put back, or by what it cannot read", () => {
      sessionStorage.setItem("nf-sign-in", `x,,${Date.now() + 3_600_000},${Date.now() + 3_600_000}`);
      expect(arrive(ways, to(RETURN_TO))).toEqual([RETURN_TO]);
    });
  },
);

it("counts as one tab, whichever of the two sent it on", () => {
  const [script, app] = EACH;
  expect([[script], [app], [script]].map((ways) => arrive(ways, to(RETURN_TO)))).toEqual([[RETURN_TO], [RETURN_TO], ["/track-order"]]);
});

/* Chrome's "Block all cookies" and some in-app browsers: reading it throws, there is none, or nothing can be written. */
describe.each([
  ["throws", { get: () => { throw new DOMException("denied", "SecurityError"); } }],
  ["is missing", { value: null }],
  ["is full", { value: { getItem: () => null, setItem: () => { throw new DOMException("full", "QuotaExceededError"); } } }],
] as [string, PropertyDescriptor][])("with a storage that %s", (_, storage) => {
  beforeEach(() => void Object.defineProperty(window, "sessionStorage", { ...storage, configurable: true }));

  it.each(EACH)("%s still sends the tab on, wherever it comes from", (way) => {
    for (const from of ["", "https://shopify.com/", "https://payments.nairaflore.com/", "https://nairaflore.com.evil.example/"]) {
      expect(arrive([way], to(RETURN_TO), { from })).toEqual([RETURN_TO]);
    }
  });

  /* A tab we have just sent on comes back with our own address as the page before it. */
  it.each(EACH)("%s does not send it round", (way) => {
    expect(arrive([way], to(RETURN_TO), { from: "https://nairaflore.com/" })).toEqual(["/track-order"]);
  });
});

/* Nothing translates this script: one arrow or "?." too new for a phone, and the whole guard is gone there, for every address. */
it("is written for older phones where the homepage's file carries it", () => {
  expect(FIRST_SCRIPT).toContain("login_with_shop");
  expect(FIRST_SCRIPT).not.toMatch(/=>|`|\?\.|\?\?|\.\.\.|\b(?:let|const|class|async|await)\b/);
});
