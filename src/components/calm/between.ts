import type { Piece } from "./types";

/** The first photograph over the whole width stands after so many cards, every next one so many further on. */
export const FIRST = 7;
export const EVERY = 12;

/**
 * Her photographs over the whole width between the cards of the shop, one for each place. None stands close to the card of
 * its own piece, which may show the same photograph: another one goes there, or two change places. If neither can be done,
 * it still stands there unless the card shows her too; then the place stays empty.
 */
export const between = (cards: { of: Piece[] }[], photos: Piece[]): (Piece | undefined)[] => {
  const left = [...photos];
  const out: (Piece | undefined)[] = [];
  const near = (place: number, p?: Piece) => {
    const at = FIRST + EVERY * place;
    return !!p && cards.slice(Math.max(0, at - 5), at + 7).some((c) => c.of.some((o) => o.handle === p.handle));
  };
  for (let place = 0; left.length && FIRST + EVERY * place < cards.length - 4; place++) {
    let n = left.findIndex((p) => !near(place, p));
    if (n < 0) {
      const other = out.findIndex((p, k) => !!p && !near(place, p) && !near(k, left[0]));
      if (other >= 0) {
        out.push(out[other]);
        out[other] = left.shift();
        continue;
      }
      n = left.findIndex((p) => !p.tile?.list);
    }
    out.push(n < 0 ? undefined : left.splice(n, 1)[0]);
  }
  return out;
};
