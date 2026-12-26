/*
  The calm page: white, small type, large photographs of the real pieces, and
  one gesture. A thumb drawn along the stones changes their colour.
*/
export type Place = "ear" | "neck" | "hand";
export const PLACES: readonly Place[] = ["ear", "neck", "hand"];

/** Points of a photo, as shares of its width and height. */
export type Shape = [number, number][];

/** The close-up of the piece, cut out with its own shadow. */
export type Jewel = {
  src: string;
  /** Height over width. */
  ar: number;
  stand: Stand;
  /** The gaps between its stones, first to last, one line of as many points for each. Every colour of a family has the same ones, so a thumb can turn it to the next colour stone by stone. */
  gaps?: Shape[];
};
/** How it stands on the first screen: how wide the photo is at least and at most, in widths of the page; how wide it is in heights of the free room; which point across it stands at which point across the page; and which height of it, in its own widths, stands in the middle of the room. */
export type Stand = { w: [number, number]; k: number; ax: number; x: number; mid: number };

/*
  What it takes to put three pieces on her at once. All of it in centimetres of
  her body: her lips are five across.
*/
/** An earring cut out with the shadow it throws: how wide the picture is, which point of it goes where her ear is pierced, how far it hangs from there, and whether she was taken with her face to the left (1) or the right. */
export type Lobe = { src: string; w: number; ar: number; at: [number, number]; side: number; low: number };
/** Her photo with a necklace on: how wide it is, where her ear is pierced and where it ends, her lips, how low the necklace hangs along its way, and the side the ear is on. `hand`: her own hand is in it already. */
export type Bust = { w: number; lobe: [number, number, number]; lips: [number, number]; side: number; line: [number, number][]; hand?: number };
/** Her arm or hand with the piece on it, cut out: its outline from the middle of the piece, 1 where only the photo ends. `left`: it is her left one. `short`: hardly more than the hand. */
export type Hand = { src: string; w: number; ar: number; at: [number, number]; r: [number, number]; line: [number, number, number][]; left?: boolean; short?: boolean };
/** Her wearing it, on white; `near`: the same photograph from close by, five high and four wide; and its part in the picture of all three, one of these, by its place. */
export type Her = { on: string; near?: string; ar: number; fx: number; fy: number; lobe?: Lobe; bust?: Bust; arm?: Hand };

/** The whole piece, cut out and trimmed to its edges, and the same small. `run`: photographed without its ends, so it goes out softly on that side. */
export type Whole = { src: string; thumb: string; ar: number; run?: "up" | "down" };

/** How large it really is: how wide the cut-out is in centimetres, and its size in a sentence or two. */
export type Real = { cm: number; say: string[] };
/** A fact beside a line to the part it is about: where that is on the cut-out, which way the line goes from there and how far, in dots; over an upright line the words begin at it, stand over its middle or end at it. */
export type Pinned = { at: [number, number]; go: "up" | "right" | "left"; by: number; to?: "mid" | "end"; say: string };

export type Photo = { src: string; ar: number; say: string; of: "worn" | "close" | "whole" };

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
  /** A ring's size, or a bracelet's, said wherever it is offered. */
  size?: string;
  /** The price is that of two. */
  pair?: boolean;
  made?: string;
  /** What it is coated with, in as few words as can be. */
  metal?: string;
  fits?: string;
  /** How to find out at home whether it fits: the wrists it is made for, and what the ends of a banknote do that is wrapped round one. */
  check?: { size: string; less: string; just: string; more: string };
  /* From here on: only pieces with a page of their own. */
  jewel?: Jewel;
  real?: Real;
  /** What there is to know about its parts, pinned to it on the ruler; and how much room that takes above it. */
  pins?: Pinned[];
  room?: number;
  blurb?: string;
  about?: string;
  details?: string[];
  pvd?: string;
  care?: string;
  coat?: string;
  photos?: Photo[];
  /** What to wear with it, best first. */
  with?: Partial<Record<Place, string[]>>;
  /** Pieces that are one another in another colour, photographed alike. */
  family?: string;
  colour?: string;
  /** One real stone of it, cut from its close-up. */
  link?: string;
  /** The handles of the pieces for a wrist this one is too large for, and too small for. */
  slim?: string;
  wide?: string;
};

export type Line = { piece: Piece; quantity: number };
export type Cart = {
  /** In the order they were put in. */
  lines: Line[];
  add: (pieces: Piece[]) => void;
  remove: (handle: string) => void;
};

/** What a customer wrote. No name is shown. */
export type Words = { text: string; on: string; when: string; stars: number };
/** Where a question goes: the link that opens the chat, and the number to read. */
export type Asks = { href: string; number: string };
