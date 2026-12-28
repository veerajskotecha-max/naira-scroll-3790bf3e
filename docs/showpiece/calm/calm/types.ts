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
  /** One size for all on the first screen: how much smaller or larger than its photo it stands, and where its middle is in it. */
  fit?: [scale: number, x: number, y: number];
  /** What runs out of the photo at its sides (the band behind a stone) goes out softly there. */
  soft?: 1;
  /** It shows all of the piece, not a part of it close by. */
  whole?: boolean;
  /** The gaps between its stones, first to last, one line of as many points for each. Every colour of a family has the same ones, so a thumb can turn it to the next colour stone by stone. */
  gaps?: Shape[];
  /** Its shadow, where that is a picture of its own. Every colour of a family stands in the same one, so it stays while they change. */
  shade?: string;
};
/** How it stands on the first screen: how wide the photo is at least and at most, in widths of the page; how wide it is in heights of the free room; which point across it stands at which point across the page; and which height of it, in its own widths, stands in the middle of the room. */
export type Stand = { w: [number, number]; k: number; ax: number; x: number; mid: number; /** It lies level across the photo: on a low phone it keeps to the middle and does not go up. */ level?: boolean };

/*
  What it takes to put three pieces on her at once. All of it in centimetres of
  her body: her lips are five across.
*/
/** An earring cut out with the shadow it throws, as large beside her face as in the shop's own photo of it: how wide the picture is, which point of it goes where her ear is pierced, how far it hangs from there, and whether she was taken with her face to the left (1) or the right. */
export type Lobe = { src: string; w: number; ar: number; at: [number, number]; side: number; low: number; high: number };
/** Her photo with a necklace on: how wide it is, where her ear is pierced and where it ends, her lips, how low the necklace hangs along its way, and the side the ear is on. `hand`: her own hand is in it already. `face`: her face is drawn so many times larger than the rest; an earring goes by her face. */
export type Bust = { w: number; lobe: [number, number, number]; lips: [number, number]; side: number; line: [number, number][]; hand?: number; face?: number; /** Her photo where it is another one than on the necklace's own page, and its height in widths. */ src?: string; ar?: number; /** The necklace alone, to lie over that photo: where, from the left, from the top, its width and height, in shares of the photo. */ over?: { src: string; at: [number, number, number, number] } };
/** Her arm or hand with the piece on it, cut out: its outline from the middle of the piece, 1 where only the photo ends. `left`: it is her left one. `short`: hardly more than the hand. */
export type Hand = { src: string; w: number; ar: number; at: [number, number]; r: [number, number]; line: [number, number, number][]; left?: boolean; short?: boolean };
/** Her wearing it, on white; `near`: the same photograph from close by, of which the lower part is shown, so many of its widths high (`tall`); and its part in the picture of all three, one of these, by its place. */
/** `in`: the colour or metal she has on there, of a piece that comes in several. */
/** `fx`, `fy`: where the piece is in the photograph. */
export type Her = { on: string; near?: string; in?: string; tall?: number; ar: number; fx: number; fy: number; lobe?: Lobe; bust?: Bust; arm?: Hand };

/** The whole piece, cut out and trimmed to its edges, and the same small. `run`: photographed without its ends, so it goes out softly on that side. */
export type Whole = { src: string; thumb: string; ar: number; run?: "up" | "down"; /** On white and not cut out: where it lies in that photo, from the left, from the top and how wide it is, in widths of the photo. */ box?: [number, number, number]; /** The photograph ends before the piece does. */ part?: boolean };

/** How large it really is: how wide the cut-out is in centimetres, and its size in a sentence or two. */
export type Real = { cm?: number; say: string[] };
/** A fact beside a line to the part it is about: where that is on the cut-out, which way the line goes from there and how far, in dots; over an upright line the words begin at it, stand over its middle or end at it. */
export type Pinned = { at: [number, number]; go: "up" | "right" | "left"; by: number; to?: "mid" | "end"; say: string };

export type Photo = { src: string; shade?: string; ar: number; say: string; of: "worn" | "close" | "whole" | /** another view of it, or she wears it once more */ "more" };

/** One thing to choose: a colour with one of its stones, a metal, a size. `tile`: the piece in it, on white. */
export type Option = {
  /** Its colour as the filter knows it. */
  tone?: string; say: string; mark?: string; tile?: string; whole?: Whole; out?: boolean;
  /** Her in this one: the photograph, the one from nearer, the cut-out for the picture of all three. */
  her?: { on: string; near: string; src: string; in: string; /** Where the piece is in it, where she was photographed otherwise in this one. */ fx?: number; fy?: number; /** The same photograph where the piece has it already, further down: once is enough. */ twin?: string };
  /** The close-up in this one, taken as the first one is. */
  jewel?: string };
export type Choice = { name: "Colour" | "Metal" | "Size"; of: Option[] };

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
  /** Its photographs in the shop, four wide and five high: the piece on white, and she wears it. */
  tile?: { piece: string; on?: string };
  /** What there is to choose before it goes into the bag, and which of it can be had together: "Silver / US 7". */
  choice?: Choice[];
  ok?: string[];
  /** What was chosen, and the handle of the piece it was chosen on. */
  chosen?: string;
  of?: string;
  /** Sold out; or made to order. */
  out?: boolean;
  pre?: boolean;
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
  /** What is most like it, best first. */
  like?: string[];
  /** What to wear with it, best first. */
  with?: Partial<Record<Place, string[]>>;
  /** Pieces that are one another in another colour, photographed alike. */
  family?: string;
  colour?: string;
  /** One real stone of it, cut from its close-up; and one that fills a square. */
  link?: string;
  mark?: string;
  /** The handles of the pieces for a wrist this one is too large for, and too small for. */
  slim?: string;
  wide?: string;
};

export type Line = { piece: Piece; quantity: number };
export type Cart = {
  /** In the order they were put in. */
  lines: Line[];
  add: (pieces: Piece[]) => void;
  /** So many of a piece that is in there. */
  set: (handle: string, quantity: number) => void;
  remove: (handle: string) => void;
};

/** What a customer wrote, and the photographs that came with it. No name is shown. */
export type Words = { text: string; on: string; when: string; stars: number; photos?: string[]; /** Its photograph shows little of the piece, so it comes after the others. */ late?: boolean };
/** One of the shop's own films: a still of it, and the pieces that are in it. */
export type Reel = { film: string; /** Where the film does not lie as a file of its own: this brings it, and says where it then is. */ bring?: () => Promise<string>; cover: string; of: Piece[] };
/** Where a question goes: the link that opens the chat, and the number to read. */
export type Asks = { href: string; number: string; /** Where the shop's own pages are: returns, an order on its way, privacy. */ home?: string };
