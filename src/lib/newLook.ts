import { routeKeyFor, type RouteKey } from "./routeCode";

/*
  The shop's new look, white and quiet with large photographs, on every page:
  they bring their own header, menu and foot (components/calm). Only /admin has
  none of it.
  The switch puts back the former home page, Shop All with its collections, the
  product pages and the bag, whose files are still here. The other pages were
  made over in their own files: their former look is in git.
*/
export const NEW_LOOK: boolean = true;

/* The pages whose new look is in a file of another name. */
const FILES: Partial<Record<RouteKey, string>> = { Index: "CalmHome", Jewellery: "CalmShop", JewelleryCategory: "CalmShop", JewelDetailNext: "CalmPiece" };

/** The file in src/pages that a route's page is made from (scripts/prerender.ts lets a saved page fetch only its own code). */
export const pageFileOf = (key: RouteKey): string => (NEW_LOOK && FILES[key]) || key;

export const inNewLook = (pathname: string): boolean => {
  if (/^\/admin(\/|$)/.test(pathname)) return false;
  const key = routeKeyFor(pathname);
  return NEW_LOOK || !(key && key in FILES);
};

/** Its letters (components/calm/calm.css), asked for at the top of a saved page (lib/photographsFirst.ts). */
export const LETTERS = ["/assets/j/jost-400-6ef4c489.woff2", "/assets/j/jost-500-e88f1209.woff2"];

/** The page is being saved for the first visit (scripts/prerender.ts), not looked at by a shopper. */
export const captured = (): boolean => typeof navigator !== "undefined" && Boolean(navigator.webdriver);
