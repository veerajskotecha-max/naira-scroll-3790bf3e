import type { CSSProperties, ReactNode } from "react";
import { asPut, canBe, holds, inIndia, INDIAN, linesOf, pageOf, Pic, Price, To } from "./bits";
import type { Piece } from "./types";

/** What a tap on the button under a piece does, said in words. */
export const sayOf = (piece: Piece, held: boolean, look?: string, worn?: boolean) => {
  if (piece.out) return "Sold out";
  if (held) return "In your bag";
  if (piece.pre) return "Pre-order";
  const at = piece.choice?.findIndex((c) => c.name !== "Size") ?? -1;
  if (piece.bare && at >= 0) return `Choose ${piece.choice![at].name.toLowerCase()}`;
  if (look && at >= 0 && !canBe(piece, [], at, look)) return worn ? "Choose colour" : `${look} is sold out`;
  return piece.choice?.some((c) => c.name === "Size") ? "Choose size" : "Add to bag";
};

/* The US sizes of a ring, the smallest and the largest: as far as it adjusts, or those it can be had in. */
const sizesOf = (piece: Piece) => {
  const sizes = piece.choice?.find((c) => c.name === "Size")?.of;
  return piece.size?.match(/US \d+ to \d+/)?.[0] ?? (sizes && `${sizes[0].say} to ${sizes[sizes.length - 1].say.replace("US ", "")}`);
};

/** What decides whether it is for her at all: when it comes, the wrists it fits, and the sizes of a ring, as they are counted in India. */
export const noteOf = (piece: Piece) => {
  if (piece.out) return null;
  if (piece.pre) return "Ships within 2 weeks";
  if (piece.fits) return piece.fits;
  const one = piece.sized && piece.size?.match(/^US \d/)?.[0];
  if (one) return `Indian size ${INDIAN[one]} only`;
  const sizes = sizesOf(piece);
  if (sizes) return /^adjusts/.test(piece.size ?? "") ? `Adjustable, ${inIndia(sizes)}` : inIndia(sizes).replace("Indian", "Indian sizes");
  /* A bracelet without a stated wrist says how long or how wide inside it is. */
  const round = (piece.place === "hand" || piece.place === "ring") && /cm (long|inside|across)|mm inside/.test(piece.size ?? "") ? piece.size!.replace(/^[a-z]/, (c) => c.toUpperCase()) : null;
  return round ?? (piece.size === "two open bands" ? "Adjustable, about 17 mm inside" : null);
};

/** What a computer has room for besides: the US sizes of a ring, and of everything else how large it is. */
export const moreOf = (piece: Piece) => {
  if (piece.out || piece.pre) return null;
  const us = (piece.sized && piece.size?.match(/^US \d/)?.[0]) || sizesOf(piece);
  if (us && !piece.fits) return ` (${us})`;
  return noteOf(piece) ? null : piece.measure?.replace(/^[a-z]/, (c) => c.toUpperCase()) ?? null;
};

/** Puts a piece in the bag without leaving the page, or asks for its size first. Once it is in there it is ticked off. */
export const Put = ({ piece, name, held, look, worn, onAdd }: { piece: Piece; name: string; held: boolean; look?: string; /** It is only what she wears in the photograph, not what was asked for. */ worn?: boolean; onAdd: () => void }) => {
  const say = sayOf(piece, held, look, worn);
  return (
    <button type="button" className="ca-put" data-held={(held && say === "In your bag") || undefined} data-gone={say.endsWith("old out") || undefined} onClick={onAdd} aria-label={held ? `${name} is in your bag. Open your bag` : `${say}: ${name}`}>
      {held && say === "In your bag" && (
        <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
          <path d="M1.5 7.4l3.6 3.6L12.6 3" />
        </svg>
      )}
      {say}
    </button>
  );
};

/*
  A piece in the shop: its photograph on white and, over it, the one of her
  wearing it, whichever the shop shows now. Under it its name, its price and,
  if it comes in several, its colours as real stones.
*/
const Tile = ({ piece, name, many, on, off, plain, list, eager, held, look, worn, note: said, i, to, onOpen, onAdd, children }: {
  piece: Piece;
  /** Its page, in the colour it was asked for in. */
  to?: string;
  /** What it is called where it stands for all its colours. */
  name?: string;
  /** "8 colours". */
  many?: string;
  /** She wears it. */
  on?: boolean;
  /** Photographs of her have not been asked for yet. */
  off?: boolean;
  /** Its photograph, its name and its price, and nothing else. */
  plain?: boolean;
  /** It stands in one of the shop's lists: a necklace whose chain ends in its photograph is shown there on her, or going out softly. */
  list?: boolean;
  eager?: boolean;
  held?: boolean;
  /** The colour or metal it stands there in, if it comes in several. */
  look?: string;
  worn?: boolean;
  /** What has to be said of the photograph. */
  note?: string;
  /** Its place in the row and among the rows, for the wave in which the photographs change. */
  i?: number;
  onOpen: () => void;
  onAdd?: () => void;
  children?: ReactNode;
}) => {
  const say = name ?? linesOf(piece).name;
  const gone = piece.out ? "Sold out" : piece.pre ? "Pre-order" : null;
  const note = said ?? (plain ? null : noteOf(piece));
  const extra = said || plain ? null : moreOf(piece);
  const face = (list && piece.tile?.list) || piece.tile?.piece;
  return (
    <div className="ca-tile" data-on={(on && !!piece.tile?.on) || undefined} style={{ "--i": i ?? 0 } as CSSProperties}>
      <To className="ca-tile__open" to={to ?? pageOf(piece)} onGo={onOpen} aria-label={`View ${say}${many ? `, ${many}` : ""}${gone ? `, ${gone.toLowerCase()}` : ""}`}>
        <span className="ca-tile__photo" data-ends={face === piece.tile?.piece ? piece.ends : undefined}>
          <Pic key={face} src={face} loading={eager ? undefined : "lazy"} fetchPriority={eager ? "high" : undefined} />
          {!off && piece.tile?.on && <Pic key={piece.tile.on} src={piece.tile.on} className="ca-tile__on" loading="lazy" />}
        </span>
        <b>{say}</b>
        <small className="ca-price">
          <Price piece={piece} />
          {gone && !onAdd && <em>{gone}</em>}
        </small>
        {(note || extra) && (
          <small data-extra={!note || undefined}>
            {note}
            {extra && (!note || extra[0] === " ") && <span>{extra}</span>}
          </small>
        )}
      </To>
      {children}
      {onAdd && <Put piece={piece} held={!!held} look={look} worn={worn} name={say} onAdd={piece.out ? onOpen : onAdd} />}
    </div>
  );
};

/** Pieces two by two, as in the shop. */
export const Tiles = ({ pieces, held, plain, list, onOpen, onAdd }: { pieces: Piece[]; held?: Set<string>; plain?: boolean; list?: boolean; onOpen: (piece: Piece) => void; onAdd?: (piece: Piece) => void }) => (
  <ul className="ca-tiles">
    {pieces.map((p, i) => (
      <li key={p.handle} data-right={i % 2 === 1 || undefined}>
        <Tile piece={asPut(p)} off plain={plain} list={list} onOpen={() => onOpen(p)} held={holds(held, p)} onAdd={onAdd && (() => onAdd(p))} />
      </li>
    ))}
  </ul>
);

export default Tile;
