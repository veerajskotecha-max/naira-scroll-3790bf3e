import type { Piece } from "./types";

/** The colour of the stones, by the shop's own name for the piece. */
export const HUES: Record<string, RegExp> = { green: /emerald(?!-cut)|verdant|vert-/, blue: /navy|sapphire|midnight/, red: /rouge/, pink: /pink|blush/, violet: /amethyst/, lilac: /lilac|amethyst/, clear: /crystal/, black: /noir/ };
/* The Duo pieces are of both metals. */
const isSilver = (p: Piece) => /-silver$/.test(p.handle) || (!/^duo-/.test(p.handle) && /rhodium/i.test(p.metal ?? "") && !/ or /.test(p.metal ?? ""));
/** What she wears with it goes with the colour she has chosen: the same colour first, then clear stones and plain metal, another colour last; with silver, silver. */
export const matching = (piece: Piece, say?: string) => {
  const of = piece.choice?.filter((c) => c.name !== "Size").flatMap((c) => c.of) ?? [];
  const o = of.find((x) => say?.startsWith(x.say)) ?? of[0];
  const metal = o && /^(silver|gold)$/i.test(o.say) ? o.say.toLowerCase() : undefined;
  const hue = !metal && o && o !== of[0] ? o.tone : undefined;
  const rank = (q: Piece) => {
    const own = Object.keys(HUES).filter((t) => HUES[t].test(q.handle));
    if (metal) return isSilver(q) !== (metal === "silver") ? 2 : metal === "silver" && own.length && !own.includes("clear") ? 1 : 0;
    if (!hue) return 0;
    return own.includes(hue) ? 0 : !own.length || own.includes("clear") ? 1 : 2;
  };
  return (all: Piece[]) => all.map((q, i) => [q, rank(q), i] as const).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(([q]) => q);
};
