/*
  One stop on the way to Shopify's sign-in is an address of ours.

  "Find my order" opens the shopper's account at Shopify. Before its sign-in
  page Shopify sends the tab to the shop's own domain, to
  /services/login_with_shop/buyer/start, with the address it is to go on to in
  ?return_to=. This app had no such page, so a shopper who asked for her order
  read "Coming soon" (seen 29 Dec 2026). Sent on to return_to, she is asked to
  sign in, as she should be.

  Nothing is imported here on purpose: scripts/prerender.ts reads this file too,
  through lib/fallbackGuard.ts, and there lib/shopify.ts cannot be loaded.
*/

/** The shop's number at Shopify, in every address Shopify keeps for it. */
export const SHOP_ID = "68096065698";

const START = /^\/services\/login_with_shop\/buyer\/start\/?$/;
/** The only place such a tab is sent on to: anyone can write a link to our address, and it must never lead anywhere else. */
const SIGN_IN = `https://shopify.com/authentication/${SHOP_ID}/`;

export const isSignInStart = (pathname: string): boolean => START.test(pathname);

/** The address Shopify gave to go on to, letter for letter, or null where it is not its sign-in. */
export const signInTarget = (search: string): string | null => {
  const given = new URLSearchParams(search).getAll("return_to");
  if (given.length !== 1 || !given[0].startsWith(SIGN_IN)) return null;
  // And as the browser will read it: "/../" further on must not lead out of there again.
  return new URL(given[0]).href.startsWith(SIGN_IN) ? given[0] : null;
};

/** Where the tab stays if Shopify only ever sends it back: there she can ask us instead. */
const STAY = "/track-order";
const KEY = "nf-sign-in";
const MINUTE = 60_000;

/** Whether this tab was sent on twice within the last minute and is here again. If not, this time is noted too. */
const goesRound = (): boolean => {
  const now = Date.now();
  try {
    const before = (sessionStorage.getItem(KEY) ?? "").split(",").filter((t) => t && Math.abs(now - Number(t)) < MINUTE);
    if (before.length > 1) return true;
    sessionStorage.setItem(KEY, [...before, now].join());
    return false;
  } catch {
    /* With storage blocked nothing can be counted. But "Find my order" does not say
       where she comes from, so a tab that comes from an address of ours was most
       likely sent on from here a moment ago. If it was an order's link that asks
       her to sign in, the page she stays on has the same way there. */
    return document.referrer.startsWith(`${window.location.origin}/`);
  }
};

declare global {
  interface Window {
    /** This load of the page is being left for the sign-in already. */
    __nairaSentOn?: boolean;
  }
}

/** Sends the tab on, once for each load of the page: the homepage file's first script may have been quicker. */
export const goToSignIn = (to: string): void => {
  if (window.__nairaSentOn) return;
  window.__nairaSentOn = true;
  // replace, not assign: Back must not return to a URL that only bounces again.
  window.location.replace(goesRound() ? STAY : to);
};

/**
 * All of the above once more, for the first script of the homepage's file
 * (lib/fallbackGuard.ts). The host answers this address with that file, so the
 * tab goes on before the program is even asked for. It is written in the
 * plainest JavaScript, because nothing translates that script for older phones.
 * shopifySignIn.test.ts runs both on the same addresses: change them together.
 */
export const signInGuard = (): string =>
  `if(${START}.test(location.pathname)){` +
  `var r=new URLSearchParams(location.search).getAll("return_to"),t=r[0],s=${JSON.stringify(SIGN_IN)},k=${JSON.stringify(KEY)},n=Date.now(),b;` +
  "if(r.length===1&&t.indexOf(s)===0&&new URL(t).href.indexOf(s)===0){" +
  `try{b=(sessionStorage.getItem(k)||"").split(",").filter(function(x){return x&&Math.abs(n-x)<${MINUTE}});` +
  "if(b.length<2)sessionStorage.setItem(k,b.concat(n).join());" +
  "b=b.length>1" +
  '}catch(e){b=document.referrer.indexOf(location.origin+"/")===0}' +
  `window.__nairaSentOn=true;location.replace(b?${JSON.stringify(STAY)}:t)}}`;
