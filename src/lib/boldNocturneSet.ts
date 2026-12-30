import type { JewelPiece } from "@/data/jewellery";
import { NOCTURNE_HANDLES } from "@/data/boldNocturneSet";
import { liveCatalogue } from "@/hooks/useLiveJewellery";
import type { ShopifyProductNode } from "@/lib/shopify";
import { placeSoldOut } from "@/lib/shopOrder";
import { discountedSubtotal, resolveCartDiscount } from "@/lib/promo";
import { withShopperTags } from "@/lib/shopperTags";
import { OFFER_WORDS, offerNext } from "@/lib/theOffer";

/**
 * A piece as the page carries it between the build and the browser: without
 * its run-together description, which a card never draws.
 */
export const leanPiece = ({ description: _description, ...piece }: JewelPiece): JewelPiece => withShopperTags(piece);

/**
 * The set from Shopify's answers, in the set's order. A listing Shopify no
 * longer has (null), or no longer sells as jewellery, is left out: an
 * unlisted piece must not stay on the page looking buyable. A sold-out one
 * stays, drawn sold out by its card, after the buyable ones as on /jewellery.
 */
export const setFromNodes = (nodes: ReadonlyArray<ShopifyProductNode | null>): JewelPiece[] => {
  const live = liveCatalogue(nodes.filter((node): node is ShopifyProductNode => Boolean(node)));
  return orderSet(live);
};

/** The set's pieces among `pieces`, in the set's order, sold-out ones last. */
export const orderSet = (pieces: readonly JewelPiece[]): JewelPiece[] =>
  placeSoldOut(
    NOCTURNE_HANDLES.flatMap((handle) => {
      const piece = pieces.find((p) => p.handle === handle);
      return piece ? [piece] : [];
    }),
  );

/**
 * The set as both live sources see it. The page asks for its three listings
 * on their own; once the shopper has opened another view the whole catalogue
 * has answered too, possibly later. A piece is buyable only while every
 * source that has answered says so: the catalogue reading a piece sold out,
 * or no longer listed, wins over an older answer that had it in stock.
 */
export const withCatalogue = (set: readonly JewelPiece[], catalogue: readonly JewelPiece[] | null): JewelPiece[] => {
  if (!catalogue) return [...set];
  const byHandle = new Map(catalogue.map((piece) => [piece.handle, piece]));
  return orderSet(
    set.flatMap((piece) => {
      const there = byHandle.get(piece.handle);
      if (!there) return [];
      return there.availableForSale === false && piece.availableForSale !== false ? [{ ...piece, availableForSale: false }] : [piece];
    }),
  );
};

/** The offer in the site's words, with what it makes of the set, which is three pieces, and of a fourth. */
export const offerLine = (): string => `${OFFER_WORDS.name}: 1 of the 3 is free. ${offerNext(3)}.`;

/**
 * What the whole set costs in one bag, by promo.ts's own resolver and
 * rounding: the bag and the checkout reach the same figure. Null unless every
 * piece of the set is on the page and buyable, so the page never prices a set
 * nobody can buy.
 */
export const setTotal = (pieces: readonly Pick<JewelPiece, "price" | "availableForSale">[]) => {
  if (pieces.length !== NOCTURNE_HANDLES.length || pieces.some((p) => p.availableForSale === false)) return null;
  const full = pieces.reduce((sum, p) => sum + p.price, 0);
  const discount = resolveCartDiscount({ totalItems: pieces.length, lines: pieces });
  return { full, rate: discount.rate, withOffer: discountedSubtotal(full, discount) };
};

export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

/* The three views of the page, kept in the address. */
export type SetView = "set" | "bestsellers" | "all";
export const viewOf = (value: string | null): SetView => (value === "bestsellers" || value === "all" ? value : "set");

/* Params that belong to one view's grid; they mean nothing in another. */
const GRID_PARAMS = ["category", "sort", "under", "over", "stock", "tag"];

/**
 * The address for another view: the view, and everything else the address
 * carried (an advert's utm_* and fbclid above all) except the last view's
 * category and filters. The set view has no `view` at all, so the advert's
 * own link is the set.
 */
export const paramsForView = (current: URLSearchParams, next: SetView): URLSearchParams => {
  const params = new URLSearchParams(current);
  for (const key of GRID_PARAMS) params.delete(key);
  if (next === "set") params.delete("view");
  else params.set("view", next);
  return params;
};
