import type { Piece } from "./types";

/*
  What a piece is made of and what that means for her: four or five marks over
  the button, and the lines under Details. Every piece of the shop is coated by PVD, those in the colour
  of gold with 18K gold (the owner, 29 Dec 2026). The words prepared for the
  pieces do not all say so; it is put right here, for all of them at once.
  Skin-friendly and the 3-year assurance on the plating were marks of the page
  before this one, and are back (the owner, 30 Dec 2026).
*/
export type Trait = { icon: "lasts" | "metal" | "stone" | "skin" | "years"; say: string };

/* How to look after it stands elsewhere, under Care. */
const own = ({ details = [] }: Piece) => details.filter((d) => !d.startsWith("Care: "));
const said = (piece: Piece) => [...own(piece), ...(piece.stays?.say ?? [])].join("\n");
const silver = (chosen = "") => /^Silver\b/.test(chosen);

/** Gold is said only where all of it is gold: not of one chosen in silver, nor of one in two metals. */
const metalOf = (piece: Piece, chosen = "") => {
  const words = said(piece);
  const gold = /^Gold\b/.test(chosen) || (!silver(chosen) && /gold/i.test(words) && !/rhodium/i.test(words));
  return !gold ? "PVD coated" : /rose gold/i.test(words) ? "Rose gold PVD" : "18K gold PVD";
};

const ONE = /\b(?:an?|one|single) (?:[a-z]+ ){1,6}(?:zirconia|stone)\b/i;
const MORE = /stones|pav[eé]|\beach\b|\brows?\b|\banother\b|\bof (?:[a-z]+ ){1,4}zirconia/i;
/** It has one stone if it is spoken of as one and never as several. Two earrings are a pair, and a set is more than one piece. */
const alone = (lines: string[], place: Piece["place"]) => {
  const all = lines.join("\n");
  const pair = place === "ear" && !/ear cuff/i.test(all);
  return !pair && !/\bset of\b/i.test(all) && ONE.test(all) && !lines.some((s) => /zirconia|stone/i.test(s) && MORE.test(s));
};

/** The marks. That it keeps its colour is said of every piece; stones only where its own words call them cubic zirconia. */
export const traitsOf = (piece: Piece): Trait[] => {
  const lines = [...(piece.about ?? "").split(". "), ...own(piece)];
  return [
    { icon: "lasts", say: "Anti-tarnish" },
    { icon: "metal", say: metalOf(piece, piece.chosen) },
    ...(/cubic zirconia/i.test(lines.join("\n")) ? [{ icon: "stone" as const, say: alone(lines, piece.place) ? "Zirconia stone" : "Zirconia stones" }] : []),
    { icon: "skin", say: "Skin-friendly" },
    { icon: "years", say: "3-year assurance" },
  ];
};

/** The lines under Details, "what: how". Where none of them says PVD yet, the one about its coating does; where there is none about that, there is one more. */
export const detailsOf = (piece: Piece, chosen?: string): string[] => {
  /* A ring that comes in silver, too, but was only described in gold: in silver nothing of it is gold. */
  const lines = silver(chosen) && !/rhodium/i.test(said(piece)) ? own(piece).map((d) => d.replace(/(?:18K )?gold /gi, "")) : own(piece);
  if (lines.some((d) => /PVD/.test(d))) return lines;
  const at = lines.findIndex((d) => /^(?:Finish|Metal): .*coated$/.test(d));
  if (at < 0) return [...lines, `Finish: ${metalOf(piece, chosen) === "PVD coated" ? "" : "Gold "}PVD coated`];
  return lines.map((d, i) => (i === at ? d.replace(/ coated and (\w+) coated$/, " and $1 coated").replace(/coated$/, "PVD coated") : d));
};
