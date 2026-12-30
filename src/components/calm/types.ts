/*
  The calm page: white, small type, large photographs of the real pieces, and
  one gesture. A thumb drawn along the stones changes their colour.
*/
/** Where on her a piece is worn. */
export type Place = "ear" | "neck" | "hand" | "ring";
export const PLACES: readonly Place[] = ["ear", "neck", "hand", "ring"];

/** Points of a photo, as shares of its width and height. */
export type Shape = [number, number][];

/** The close-up of the piece, cut out with its own shadow. */
export type Jewel = {
  src: string;
  /** Height over width. */
  ar: number;
  stand: Stand;
  /** One size for all on the first screen: how much smaller or larger than its photo it stands, and where its middle is in it. */
  fit?: [scale: number, x: number, y: number];
  /** What runs out of the photo at its sides (the band behind a stone) goes out softly there. */
  soft?: 1;
  /** It shows all of the piece, not a part of it close by. */
  whole?: boolean;
  /** There is no photo of it alone: she is seen with it at once, across the whole screen. */
  photo?: boolean;
  /** The gaps between its stones, first to last, one line of as many points for each. Every colour of a family has the same ones, so a thumb can turn it to the next colour stone by stone. */
  gaps?: Shape[];
  /** Its shadow, where that is a picture of its own. Every colour of a family stands in the same one, so it stays while they change. */
  shade?: string;
};
/** How it stands on the first screen: how wide the photo is at least and at most, in widths of the page; how wide it is in heights of the free room; which point across it stands at which point across the page; and which height of it, in its own widths, stands in the middle of the room; `head`: where the piece begins from the top of the photo, in its widths, so that it goes out softly where it is cut by the header. */
export type Stand = { w: [number, number]; k: number; ax: number; x: number; mid: number; head?: number; /** It lies level across the photo: on a low phone it keeps to the middle and does not go up. */ level?: boolean };

/** The piece alone, as it lies on the one photograph of her in which she tries on everything: its picture, where that is there, in centimetres of her, from the left, from the top, how wide and how high; mirrored; and turned about its middle, in degrees. */
export type Lay = { src: string; at: [x: number, y: number, w: number, h: number]; flip?: boolean | number; turn?: number };
/** Her wearing it, on white; `near`: the same photograph from close by, of which the lower part is shown, so many of its widths high (`tall`); and how it lies on her where she tries it on. */
/** `in`: the colour or metal she has on there, of a piece that comes in several. */
/** `fx`, `fy`: where the piece is in the photograph. */
export type Her = { on: string; near?: string; /** `near`, as small as the window beside the first photo is. */ peek?: string; in?: string; tall?: number; ar: number; fx: number; fy: number; lay?: Lay; /** A set, a necklace that comes with its own earrings: those at her ear. */ ear?: Lay };

/** The whole piece, cut out and trimmed to its edges, and the same small. `run`: photographed without its ends, so it goes out softly on that side. */
export type Whole = { src: string; thumb: string; ar: number; run?: "up" | "down"; /** On white and not cut out: where it lies in that photo, from the left, from the top and how wide it is, in widths of the photo. */ box?: [number, number, number]; /** The photograph ends before the piece does. */ part?: boolean };

/** How large it really is: how wide the cut-out is in centimetres, and its size in a sentence or two. `of`: a picture of its own for the ruler, where the whole of it is too long or too wide to stand there as large as it is: its front, its pendant, one of the pair; `soft`: what goes on beyond the picture goes out softly. */
export type Real = { cm?: number; say: string[]; of?: Whole & { soft?: "both" | "right" | /** alone in its photograph: its shadow is not cut */ "free" } };
/** A fact beside a line to the part it is about: where that is on the cut-out, which way the line goes from there and how far, in dots; over an upright line the words begin at it, stand over its middle or end at it. */
export type Pinned = { at: [number, number]; go: "up" | "right" | "left"; by: number; to?: "mid" | "end"; say: string };

export type Photo = { src: string; shade?: string; ar: number; say: string; of: "worn" | "close" | "whole" | /** another view of it, or she wears it once more */ "more"; /** At which sides the piece runs out of its photograph. */ run?: "l" | "r" | "lr" };

/** One thing to choose: a colour with one of its stones, a metal, a size. `tile`: the piece in it, on white; `list`: the same for the shop's lists. */
export type Option = {
  /** Its colour as the filter knows it. */
  tone?: string; say: string; mark?: string; tile?: string; list?: string; whole?: Whole; out?: boolean;
  /** Her in this one: the photograph, the one from nearer, and it alone, to try on. */
  her?: { on: string; near: string; lay?: Lay; in: string; /** Where the piece is in it, where she was photographed otherwise in this one. */ fx?: number; fy?: number; /** The same photograph where the piece has it already, further down: once is enough. */ twin?: string };
  /** The close-up in this one, taken as the first one is. */
  jewel?: string };
export type Choice = { name: "Colour" | "Metal" | "Size"; of: Option[] };

/** `was`: the crossed-out price, if Shopify holds one. It is shown nowhere (see `Price` in bits.tsx). */
export type Offer = { id: string; price: number; was?: number | null };

export type Piece = {
  handle: string;
  key: string;
  name: string;
  price: number;
  was?: number | null;
  variantId: string;
  place: Place;
  her: Her;
  whole: Whole;
  /** Another of its colours, photographed so that its shape is seen. */
  turned?: { whole: Whole; say: string };
  /** The same in a small picture, where the large one is cut out without its shadow: there all of them stand in the same light. */
  small?: Whole;
  /** A ring's size, or a bracelet's, said wherever it is offered. */
  size?: string;
  /** It has a size that cannot be found out here: a ring. */
  sized?: boolean;
  /** The sizes it does not lie ready in, and how long they take. */
  also?: string;
  /** The price is that of two. */
  pair?: boolean;
  made?: string;
  /** "Gold tone", "Silver tone": said where two pieces have the same name. */
  tone?: string;
  /** What it is coated with and for how long that is assured, in as few words as can be. */
  metal?: string;
  fits?: string;
  /** The same in fewer words, where they stand on one line with others. */
  measure?: string;
  /** How to find out at home whether it fits: the wrists it is made for, and what the ends of a banknote do that is wrapped round one. */
  check?: { size: string; less: string; just: string; more: string };
  /** Its photographs in the shop, four wide and five high: the piece on white, and she wears it. `list`: what the shop's lists show for a necklace that was photographed without its ends: the chain on her, from close by, or the pendant with its chain going out softly. */
  tile?: { piece: string; on?: string; list?: string };
  /** On its tile a strand runs out of the photograph at the top or the foot. */
  ends?: "top" | "foot";
  /** What there is to choose before it goes into the bag, and which of it can be had together: "Silver / US 7". */
  choice?: Choice[];
  ok?: string[];
  /** What was chosen, and the handle of the piece it was chosen on. */
  chosen?: string;
  of?: string;
  /** What each of these costs, and its number in the shop: "Silver / US 7". */
  offers?: Record<string, Offer>;
  /** Sold out. Whatever else there is can be had at once: Shopify stops selling a piece when the last one is gone. */
  out?: boolean;
  /** How long a necklace is, and its extender, in centimetres. */
  long?: [number, number];
  /* From here on: only pieces with a page of their own. */
  jewel?: Jewel;
  real?: Real;
  /** What there is to know about its parts, pinned to it on the ruler; and how much room that takes above it. */
  pins?: Pinned[];
  room?: number;
  blurb?: string;
  /** How to wear it, in the shop's words. */
  tip?: string;
  /** What everybody asks about coated metal, a close-up of that metal, the shop's own answer, and what there is to add to it, sentence by sentence. */
  stays?: { ask: string; photo?: string; say: string[]; more: string[][] };
  about?: string;
  details?: string[];
  photos?: Photo[];
  /** Pieces that are one another in another colour, photographed alike. */
  family?: string;
  colour?: string;
  /** One real stone of it, cut from its close-up; and one that fills a square. */
  link?: string;
  mark?: string;
  /** It, or a colour of it, came into the shop after the others were prepared: there is one photograph of it here, and its page is the former one. */
  bare?: boolean;
  /** Its page, where that is not among the jewellery. */
  to?: string;
  /** The handles of the pieces for a wrist this one is too large for, and too small for. */
  slim?: string;
  wide?: string;
};

export type Line = { piece: Piece; quantity: number };
export type Cart = {
  /** In the order they were put in. */
  lines: Line[];
  add: (pieces: Piece[], /** So many of each. */ quantity?: number) => void;
  /** So many of a piece that is in there. */
  set: (handle: string, quantity: number) => void;
  remove: (handle: string) => void;
  /** Why the last one did not go in. */
  error?: string | null;
};

/** What a customer wrote, and the photographs that came with it. No name is shown. */
export type Words = { text: string; on: string; when: string; stars: number; photos?: string[]; /** Its photograph shows little of the piece, so it comes after the others. */ late?: boolean };
/** One of the shop's own films: a still of it, and the pieces that are in it. */
export type Reel = { film: string; /** Where the film does not lie as a file of its own: this brings it, and says where it then is. */ bring?: () => Promise<string>; cover: string; of: Piece[] };
/** Where a question goes: the link that opens the chat, and the number to read. */
export type Asks = { href: string; number: string; /** Where the shop's own pages are: returns, an order on its way, privacy. */ home?: string; /** In the shop itself: there without loading everything anew. */ go?: (to: string) => void };
