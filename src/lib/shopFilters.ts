import type { JewelCategory, JewelPiece } from "@/data/jewellery";
import { isAdjustableRing } from "@/data/ringFit";
import { matchesOccasion } from "@/lib/jewelleryCollections";

/*
  The words a shopper can narrow the shop by, and how each is read from a piece.

  They are a fixed list, on purpose. The panel used to offer the ten commonest
  Shopify tags, and Shopify's tags are also the shop's own filing (see
  lib/shopperTags), so a supplier's name became a style. A word that is not on
  this list is never offered, and a link that carries one filters nothing.

  Most words are read from the piece's name and its kind: Shopify tags one pair
  "Studs", and 24 are called that. "Waterproof" is a promise, so it is read from
  the tag alone, which stands only on listings that say it themselves.

  Left out, though Shopify has them: "Tarnish free" and "Hypoallergenic" (the
  shop says both of every piece, and a filter that finds 82 tells a shopper the
  other 140 are neither), "Cubic zirconia" (nearly every piece), the metals and
  pearl (the row of colours above the grid) and the kinds of piece (the tabs).
*/
export type WordGroup = "style" | "motif" | "wear" | "occasion";

export interface ShopWord {
  /** What the link carries: ?tag=Hoops,Hearts */
  key: string;
  /** What the shopper reads. */
  label: string;
  group: WordGroup;
  /** Other spellings a link may carry: the Shopify tags the panel once offered. */
  also?: string[];
  fits: (piece: JewelPiece) => boolean;
}

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const tagged = (piece: JewelPiece, ...tags: string[]) => (piece.tags ?? []).some((tag) => tags.includes(tag.trim().toLowerCase()));

/** Of this kind (any kind when none is given), and called so or tagged so. */
const called =
  (name: RegExp, kinds?: JewelCategory[], ...tags: string[]) =>
  (piece: JewelPiece) =>
    (!kinds || kinds.includes(piece.category)) && (name.test(plain(piece.name)) || tagged(piece, ...tags));

export const SHOP_WORDS: ShopWord[] = [
  { key: "Tennis", label: "Tennis bracelets", group: "style", fits: called(/\btennis\b|\briviere\b/, ["Bracelets"], "tennis") },
  { key: "Bangles", label: "Bangles & cuffs", group: "style", also: ["bangle", "cuff"], fits: called(/\bbangle\b|\bcuff\b/, ["Bracelets"], "bangle", "cuff") },
  { key: "Hoops", label: "Hoops & huggies", group: "style", also: ["huggies"], fits: called(/\bhoops?\b|\bhuggies?\b/, ["Earrings"], "hoops", "huggies") },
  { key: "Studs", label: "Studs", group: "style", fits: called(/\bstuds?\b/, ["Earrings"], "studs") },
  { key: "Drops", label: "Drops", group: "style", fits: called(/\bdrops?\b/, ["Earrings"]) },
  { key: "Ear cuffs", label: "Ear cuffs", group: "style", also: ["ear cuff"], fits: called(/\bear cuff\b/, ["Earrings"], "ear cuff") },
  { key: "Pendants", label: "Pendants", group: "style", fits: called(/\bpendant\b/, ["Necklaces"]) },
  { key: "Chains", label: "Chains", group: "style", fits: called(/\bchain\b|\blink\b|\bpaperclip\b/, ["Necklaces"]) },
  { key: "Adjustable", label: "Adjustable rings", group: "style", fits: (piece) => piece.category === "Rings" && isAdjustableRing(piece) },
  { key: "Bands", label: "Bands", group: "style", also: ["eternity"], fits: called(/\bband\b|\beternity\b/, ["Rings"], "eternity") },
  { key: "Sets", label: "Sets", group: "style", also: ["jewellery set"], fits: called(/\bset\b/, undefined, "jewellery set") },

  { key: "Hearts", label: "Hearts", group: "motif", also: ["heart"], fits: called(/\bheart/, undefined, "heart") },
  { key: "Clovers", label: "Clovers", group: "motif", also: ["clover"], fits: called(/\bclover\b|\bquatrefoil\b/, undefined, "clover") },
  { key: "Bows", label: "Bows", group: "motif", fits: called(/\bbow\b/) },

  { key: "Waterproof", label: "Waterproof", group: "wear", fits: (piece) => tagged(piece, "waterproof") },

  /* The menu's own links (data/navigation, menuOccasions). Named while one is
     in use, not offered in the panel: "Festive" and "Wedding" hold the same
     pieces. */
  { key: "Everyday", label: "Everyday", group: "occasion", fits: (piece) => matchesOccasion(piece, "Everyday") },
  { key: "Festive", label: "Festive", group: "occasion", fits: (piece) => matchesOccasion(piece, "Festive") },
  { key: "Wedding", label: "Wedding", group: "occasion", fits: (piece) => matchesOccasion(piece, "Wedding") },
];

/** The words a link's `tag` names, in the list's order; anything else in it is dropped. */
export const wordsIn = (tag: string | null | undefined): ShopWord[] => {
  const said = new Set((tag ?? "").split(",").map((part) => part.trim().toLowerCase()).filter(Boolean));
  if (!said.size) return [];
  return SHOP_WORDS.filter(({ key, also }) => said.has(key.toLowerCase()) || also?.some((other) => said.has(other)));
};

/** Those words as the link carries them, or null for none. */
export const tagOf = (words: ShopWord[]): string | null => (words.length ? words.map((word) => word.key).join(",") : null);

/** A link's `tag` with only the shop's own words left in it. */
export const cleanTag = (tag: string | null | undefined): string | null => tagOf(wordsIn(tag));

/** Studs or hoops, and with a heart: any word of a group, every group that has one. */
export const fitsWords = (piece: JewelPiece, words: ShopWord[]): boolean =>
  [...new Set(words.map((word) => word.group))].every((group) => words.some((word) => word.group === group && word.fits(piece)));
