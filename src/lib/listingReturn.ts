import type { JewelPiece } from "@/data/jewellery";
import { pieceHref } from "./colourCards";

/** Live popularity/stock sorting can move a clicked card past Show More. */
export const returnVisibleCount = (pieces: JewelPiece[], href: string | undefined, count: number, pageSize: number) => {
  if (!href) return count;
  const index = pieces.findIndex((piece) => pieceHref(piece) === href);
  return index < 0 ? count : Math.max(count, Math.ceil((index + 1) / pageSize) * pageSize);
};