import { routeKeyFor, type RouteKey } from "./routeCode";

/*
  The shop's new look, white and quiet with large photographs: Shop All and its
  collections, the product pages, the menu on them, and the bag over every page.
  One switch for all of it. Off, every one of them is what it was before.
*/
export const NEW_LOOK: boolean = true;

/* The pages that have it, and the file each of them is in. They bring their own header and menu. */
const FILES: Partial<Record<RouteKey, string>> = { Jewellery: "CalmShop", JewelleryCategory: "CalmShop", JewelDetailNext: "CalmPiece" };

/** The file in src/pages that a route's page is made from (scripts/prerender.ts lets a saved page fetch only its own code). */
export const pageFileOf = (key: RouteKey): string => (NEW_LOOK && FILES[key]) || key;

export const inNewLook = (pathname: string): boolean => {
  const key = routeKeyFor(pathname);
  return NEW_LOOK && !!key && key in FILES;
};

/** Its letters (components/calm/calm.css), asked for at the top of a saved page (lib/photographsFirst.ts). */
export const LETTERS = ["/assets/j/jost-400-6ef4c489.woff2", "/assets/j/jost-500-e88f1209.woff2"];

/** The page is being saved for the first visit (scripts/prerender.ts), not looked at by a shopper. */
export const captured = (): boolean => typeof navigator !== "undefined" && Boolean(navigator.webdriver);
