import type { CSSProperties } from "react";
import type { JewelPiece } from "@/data/jewellery";
import { colourOption } from "@/lib/colourCards";
import { swatchOf } from "@/lib/swatch";

/*
  PREVIEW ONLY (look "c", lib/look.ts). The colour a piece is, so the page
  around it can take that colour: its line in the grid, the chips, the offer
  steps on its own page.

  Nothing here is guessed from a photograph. A piece's colour is read from
  what the shop already says about it, in this order:
    1. the colour it is being shown in (a card or a page on Silver, on Ruby);
    2. a colour word in its name (Rouge, Verdant, Noir, Lilac);
    3. its Pearl tag;
    4. its metal: a name ending "— Silver", else its plating tag.
  A piece with none of these keeps the brand's gold and is filed nowhere.

  The words are colours, not gemstones: a green stone is "Green", never
  "Emerald". The stones are cubic zirconia and the rail must not suggest
  otherwise.
*/
export type ToneKey = "gold" | "silver" | "rose" | "pearl" | "clear" | "green" | "red" | "violet" | "blue" | "aqua" | "pink" | "black";

export interface Tone {
  key: ToneKey;
  /** The word a shopper reads on the colour rail. */
  label: string;
  /** The colour itself: the gem, a filled chip. */
  fill: string;
  /** A line of it that shows on ivory (a pearl or a clear stone is too pale to draw with). */
  line: string;
  /** Ink or ivory, whichever reads on the colour itself (4.5:1). */
  on: string;
  /** The same colour dark enough to be words on ivory or on its own wash (4.5:1). */
  deep: string;
  /** A pale ground of it, behind ink text. */
  wash: string;
}

const INK = "#1A1614";
const IVORY = "#FBF3EC";

const tone = (key: ToneKey, label: string, fill: string, deep: string, wash: string, extra: { line?: string; on?: string } = {}): Tone => ({
  key,
  label,
  fill,
  deep,
  wash,
  line: extra.line ?? fill,
  on: extra.on ?? INK,
});

export const TONES: Record<ToneKey, Tone> = {
  gold: tone("gold", "Gold", "#C99A4C", "#7D5E24", "#F6EAD3"),
  silver: tone("silver", "Silver", "#BFC5CC", "#565D65", "#ECEEF0", { line: "#A3ABB4" }),
  rose: tone("rose", "Rose gold", "#D9A28E", "#8C5441", "#F8E6DE"),
  pearl: tone("pearl", "Pearl", "#EADFCF", "#6E6253", "#F5EEE3", { line: "#C7B59B" }),
  clear: tone("clear", "Clear", "#DDE7EC", "#52626B", "#EDF2F4", { line: "#AEBDC6" }),
  green: tone("green", "Green", "#1F7A4D", "#1A6641", "#E1EEE6", { on: IVORY }),
  red: tone("red", "Red", "#9B1B30", "#8C182B", "#F6E2E4", { on: IVORY }),
  violet: tone("violet", "Violet", "#7B4FA0", "#69428B", "#EDE4F3", { on: IVORY }),
  blue: tone("blue", "Blue", "#2D4F9E", "#28468D", "#E2E8F4", { on: IVORY }),
  aqua: tone("aqua", "Aqua", "#7FC8D6", "#236A78", "#E2F2F5"),
  pink: tone("pink", "Pink", "#E79DB0", "#9C4560", "#FBE7EC"),
  black: tone("black", "Black", "#26211F", "#1A1614", "#EAE5E1", { on: IVORY }),
};

/** The order of the colour rail: the metals, pearl, then the stones. */
export const TONE_ORDER: ToneKey[] = ["gold", "silver", "rose", "pearl", "green", "red", "pink", "violet", "blue", "aqua", "black"];

const METALS: ToneKey[] = ["gold", "silver", "rose"];
const isMetal = (key: ToneKey | null): key is "gold" | "silver" | "rose" => key !== null && METALS.includes(key);

/** What a colour is made of, which is how its mark is drawn (look/Gem): a
    band of the metal, a pearl, or a cut stone. A colour the shop does not
    file (null) is a stone. */
export type ToneMaterial = "metal" | "pearl" | "stone";
export const materialOf = (key: ToneKey | null | undefined): ToneMaterial => (isMetal(key ?? null) ? "metal" : key === "pearl" ? "pearl" : "stone");

/* "Emerald-cut" names a shape, not a colour; "Rose" alone is a flower. */
const STONE_WORDS: Array<[RegExp, ToneKey]> = [
  [/\b(aqua|aquamarine|sky blue|blue zircon)\b/, "aqua"],
  [/\b(emerald(?![\s-]?cut)|verdant|green|peridot)\b/, "green"],
  [/\b(ruby|rouge|garnet|red)\b/, "red"],
  [/\b(amethyst|lilac|lavender|violet|purple)\b/, "violet"],
  [/\b(sapphire|navy|blue)\b/, "blue"],
  [/\b(blush|pink|fuchsia)\b/, "pink"],
  [/\b(noir|black|onyx)\b/, "black"],
  [/\bpearls?\b/, "pearl"],
  [/\b(crystal|white|clear)\b/, "clear"],
];

const METAL_WORDS: Array<[RegExp, ToneKey]> = [
  [/\brose[\s-]?(gold|tone)\b/, "rose"],
  [/\b(silver|rhodium)\b/, "silver"],
  [/\bgold\b/, "gold"],
];

const read = (words: Array<[RegExp, ToneKey]>, text: string): ToneKey | null => {
  const lower = text.toLowerCase();
  return words.find(([pattern]) => pattern.test(lower))?.[1] ?? null;
};

/** The colour one value of a colour option names: "Silver", "Royal Blue", "Ruby". */
export const toneOfValue = (value: string): ToneKey | null => read(METAL_WORDS, value) ?? read(STONE_WORDS, value);

/** The colour a mark is drawn in (look/Gem) for a listing's colour word. A
    metal, a pearl or a clear stone is drawn in the look's one colour for it,
    so a gold mark is the same gold in the colour row, on a card and on a
    piece's page. A coloured stone keeps its listing's own shade (lib/swatch:
    a light amethyst is not an amethyst). */
export const markFill = (value: string): string => {
  const key = toneOfValue(value);
  if (key && (materialOf(key) !== "stone" || key === "clear")) return TONES[key].fill;
  return swatchOf(value) ?? (key ? TONES[key].fill : TONES.gold.fill);
};

/* A metal named at the end of a name ("Crystal Filament Bracelet — Rose Tone"),
   or as the piece's own word ("Woven Gold Hoops"). */
const metalInName = (name: string): ToneKey | null => {
  const tail = name.split(/\s[—–-]\s/).slice(1).join(" ");
  return read(METAL_WORDS, tail) ?? read(METAL_WORDS, name);
};

const metalInTags = (tags: string[] = []): ToneKey[] => {
  const all = tags.join(" | ").toLowerCase();
  const found: ToneKey[] = [];
  if (/rose gold/.test(all)) found.push("rose");
  if (/\b18k gold|\bgold tone/.test(all.replace(/rose gold tone/g, ""))) found.push("gold");
  if (/rhodium|silver tone/.test(all)) found.push("silver");
  return found;
};

const stoneOf = (piece: JewelPiece): ToneKey | null =>
  read(STONE_WORDS, piece.name) ?? ((piece.tags ?? []).some((tag) => /^pearl$/i.test(tag.trim())) ? "pearl" : null);

/** The metals a piece is sold in. */
const metalsOf = (piece: JewelPiece): ToneKey[] => {
  const option = colourOption(piece);
  const chosen = (option?.values ?? []).map(toneOfValue).filter(isMetal);
  if (chosen.length) return [...new Set(chosen)];
  const named = metalInName(piece.name);
  if (named) return [named];
  const tagged = metalInTags(piece.tags);
  /* Two platings on a piece sold one way is a two-tone piece: filed under both. */
  return tagged;
};

/**
 * The colour a piece is, in the colour it is shown in (`value`, a card's or a
 * page's chosen metal or stone). A coloured stone or a pearl wins over the
 * metal it is set in; a clear stone leaves the metal to speak. Null when the
 * shop says nothing about its colour.
 */
export const toneKeyOf = (piece: JewelPiece, value: string | undefined = piece.colour?.value): ToneKey | null => {
  const shown = value ? toneOfValue(value) : null;
  if (shown && !isMetal(shown) && shown !== "clear") return shown;
  const stone = shown === "clear" ? "clear" : stoneOf(piece);
  if (stone && stone !== "clear") return stone;
  if (isMetal(shown)) return shown;
  return metalsOf(piece)[0] ?? (stone === "clear" ? "clear" : null);
};

/** The piece's colour for the page around it; the brand's gold when nothing is known. */
export const toneOf = (piece: JewelPiece, value?: string): Tone => TONES[toneKeyOf(piece, value) ?? "gold"];

/** Every colour a piece is filed under on the rail: its metals, and its stones' colours. */
export const toneKeys = (piece: JewelPiece): ToneKey[] => {
  const option = colourOption(piece);
  const keys = new Set<ToneKey>(metalsOf(piece));
  for (const value of option?.values ?? []) {
    const key = toneOfValue(value);
    if (key) keys.add(key);
  }
  const stone = stoneOf(piece);
  if (stone) keys.add(stone);
  keys.delete("clear");
  return TONE_ORDER.filter((key) => keys.has(key));
};

/** The value of a piece's colour option that shows it in a colour: Silver for silver. */
export const valueForTone = (piece: JewelPiece, key: ToneKey): string | undefined =>
  colourOption(piece)?.values.find((value) => toneOfValue(value) === key);

/** The colours a list of pieces can be shopped by, with how many pieces each holds. */
export const toneCounts = (pieces: JewelPiece[]): Array<{ tone: Tone; count: number }> => {
  const counts = new Map<ToneKey, Set<string>>();
  for (const piece of pieces) {
    for (const key of toneKeys(piece)) {
      if (!counts.has(key)) counts.set(key, new Set());
      counts.get(key)!.add(piece.handle);
    }
  }
  return TONE_ORDER.filter((key) => counts.has(key)).map((key) => ({ tone: TONES[key], count: counts.get(key)!.size }));
};

export const isToneKey = (value: string | null | undefined): value is ToneKey => Boolean(value) && Object.prototype.hasOwnProperty.call(TONES, value as string);

/** A colour as the custom properties the look's stylesheet reads (show.css). */
export const toneVars = (tone: Tone): CSSProperties =>
  ({ "--tn": tone.fill, "--tn-line": tone.line, "--tn-deep": tone.deep, "--tn-wash": tone.wash, "--tn-on": tone.on }) as CSSProperties;
