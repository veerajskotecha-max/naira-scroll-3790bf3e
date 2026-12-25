/*
  The Colour Field: a piece's page is one flat field of its own stone's colour.
  What is yours is in its natural colours; what is not yet is in its stone's
  one colour. Every change floods in through the cut of a stone.
*/
export type Place = "ear" | "neck" | "hand";
export const PLACES: readonly Place[] = ["ear", "neck", "hand"];

/** Points of a photo, as shares of its width and height. */
export type Shape = [number, number][];
/** An outline whose points say whether they lie on the piece itself (1) or on its shadow or beside it (0). */
export type Near = [number, number, number][];

/** The close-up of the piece with nothing behind it but its own shadow. */
export type Jewel = {
  src: string;
  /** The same, a few dots wide, inside the page itself: what stands there until the photo has come. */
  mini?: string;
  /** Height over width. */
  ar: number;
  /** How wide it is drawn, in screens; how narrow it may get on a short screen. */
  w: number;
  least: number;
  /** Which point across the photo stands at which point across the screen. */
  fx: number;
  x: number;
  /** The highest and lowest point of the jewel that is on the screen, as shares of the photo's height. */
  top: number;
  foot: number;
  /** Degrees it is turned. */
  tilt?: number;
  /** How far its highest point stands over the word's foot, in capitals; or, the same for every colour of a family, in screens. */
  lap?: number;
  sink?: number;
  /** How far the word is raised from there, in capitals: a long word is set smaller and would stand among the claws. */
  up?: number;
  /** The part of it that stands before the word. The rest passes behind the letters, so the word is threaded through the piece. */
  near?: Near;
  /** What puts the part behind the letters a little out of the light: the page's colour in its shape, thin, and thinner still towards the near part. */
  shade?: string;
  /** The set it was photographed on, in its own light, painted in the page's colour; and where that lies, as shares of the photo (left, top, right, bottom). */
  ground?: { src: string; box: [number, number, number, number] };
  door: Door;
};

/** The way in, traced on the photo: an opening she stands behind, or a stone or a polished face of the piece she is seen in. */
export type Door = {
  /** Its outline, and the part of it with nothing in the way, if that is less. */
  clip: Shape;
  clear?: Shape;
  /** How far the camera turns on the way through, in degrees. */
  roll?: number;
  /** A stone: it alone, every facet drawn sharp, where that picture lies on the photo (left, top, right, bottom), and how light its darkest, middle and lightest facets are. */
  face?: string;
  box?: [number, number, number, number];
  tone?: [number, number, number];
  /** The flat top of the stone, eight corners, clockwise: the window she is seen through. */
  table?: Shape;
  /** It has no facets: polished, it mirrors her, bent the way its own light slopes. Its picture then has two more under it, how that slopes across and down, and this is how steep the steepest is. */
  skin?: number;
};

/** Her wearing it, cut out. */
export type Her = {
  /** In natural colours. */
  on: string;
  /** The light of the photo alone, in greys: laid over a colour, she stands in that colour. Then the jewel she wears, as it is, and where on the photo it goes: left, top, right, bottom. */
  tone: string;
  gem: { src: string; box: [number, number, number, number] };
  /** Both at once in the colour of its own page. Only pieces with a page. `mini`: the same a few dots wide, inside the page itself, until the photo has come. */
  duo?: string;
  mini?: string;
  ar: number;
  /** Where the jewel is, how much closer than the frame she is drawn, and the jewel's height as a share of the width. */
  fx: number;
  fy: number;
  z: number;
  bh?: number;
  /** Where its own colours come in from, if that is not its middle: a necklace's pendant. */
  at?: [number, number];
  /** Its part in the picture of all three: one of these, by its place. */
  lobe?: Lobe;
  bust?: Bust;
  arm?: Hand;
};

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

/** The whole piece, cut out and trimmed to its edges. `run`: photographed without its ends, so it hangs from that edge of whatever it is shown on. */
export type Whole = { src: string; ar: number; run?: "up" | "down" };

/** What the ruler shows: how large the piece really is. */
export type Real = {
  /** The figure set large, and what it counts. */
  figure: string;
  of: string;
  /** How wide the cut-out is in centimetres. */
  cm: number;
  /** What is measured, said under the ruler. */
  say: string;
  /** It is wider than a phone, and `say` says so. */
  over?: boolean;
};

/** One of the shop's own photographs, as it was taken. */
export type Photo = { src: string; ar: number; say: string; of: "worn" | "close" | "still" };

export type Piece = {
  handle: string;
  key: string;
  name: string;
  price: number;
  was?: number | null;
  variantId: string;
  place: Place;
  /** Its page's colour; `light` when the lettering on it is ink. */
  field: string;
  light?: boolean;
  her: Her;
  whole: Whole;
  /** A ring's size, said wherever it is offered. */
  size?: string;
  /* From here on: only pieces with a page of their own. */
  word?: string;
  /** Under the name: what it is made of, and its size or whom it fits. */
  made?: string;
  fits?: string;
  /** It, worn, in a window as small as a stone. */
  peek?: string;
  /** How to find out at home whether it fits. */
  measure?: string;
  jewel?: Jewel;
  real?: Real;
  blurb?: string;
  about?: string;
  details?: string[];
  care?: string;
  guide?: string | null;
  coat?: string;
  photos?: Photo[];
  /** What to wear with it, best first. */
  with?: Partial<Record<Place, string[]>>;
  /** Pieces that are one another in another colour, photographed alike. */
  family?: string;
  colour?: string;
  /** One real stone of it, cut from its close-up, and how many make the piece. */
  link?: string;
  links?: number;
  /** The set of the whole close-up, in the page's colour: the jewel lies on it while its stones are counted. */
  floor?: string;
  /** The handles of the pieces for a wrist this one is too large for, and too small for. */
  slim?: string;
  wide?: string;
};

export type Line = { piece: Piece; quantity: number };
export type Cart = {
  lines: Line[];
  add: (pieces: Piece[]) => void;
  remove: (handle: string) => void;
};
