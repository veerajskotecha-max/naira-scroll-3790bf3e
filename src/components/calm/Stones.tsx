import { useEffect, useRef, type PointerEvent as Touch } from "react";
import { pageOf, To } from "./bits";
import type { Piece } from "./types";

/** How high a stone rises, by its distance from the thumb in stones. */
const rise = (d: number) => {
  const k = Math.max(0, 1 - d / 1.7);
  return k * k * (3 - 2 * k);
};

/*
  The colours side by side, each one real stone of the bracelet. The chosen one
  stands a little higher. A thumb that slides along them plays the colours one
  after the other. Up and down still scrolls.
*/
const Stones = ({ family, piece, onShow, onColour }: {
  family: Piece[];
  piece: Piece;
  /** The jewel takes this colour now. */
  onShow: (piece: Piece) => void;
  /** This is the colour she settled on. */
  onColour: (piece: Piece) => void;
}) => {
  const row = useRef<HTMLDivElement>(null);
  const hold = useRef<{ id: number; x: number; y: number; on: boolean; mids: number[]; near: number } | null>(null);
  const slid = useRef(0);
  const stones = () => [...row.current!.children] as HTMLElement[];
  const lay = (at: number | null) => stones().forEach((el, i) => (at === null ? el.style.removeProperty("--up") : el.style.setProperty("--up", rise(Math.abs(i - at)).toFixed(3))));
  /* Where the thumb is, counted in stones. */
  const count = (x: number, mids: number[]) => {
    if (x <= mids[0]) return 0;
    const i = mids.findIndex((m) => m > x);
    return i < 0 ? mids.length - 1 : i - 1 + (x - mids[i - 1]) / (mids[i] - mids[i - 1]);
  };
  const mark = (i: number) => stones().forEach((el, k) => el.toggleAttribute("data-now", k === i));
  useEffect(() => mark(family.indexOf(piece)), [family, piece]);

  const down = (e: Touch) => {
    if (e.button || !e.isPrimary) return;
    hold.current = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, mids: stones().map((el) => ((r) => r.left + r.width / 2)(el.getBoundingClientRect())), near: family.indexOf(piece) };
  };
  const move = (e: Touch) => {
    const h = hold.current;
    if (!h || e.pointerId !== h.id) return;
    if (!h.on) {
      const [dx, dy] = [Math.abs(e.clientX - h.x), Math.abs(e.clientY - h.y)];
      if (dy > 10 && dy > dx) return void (hold.current = null);
      if (dx < 7) return;
      h.on = true;
      row.current!.setPointerCapture(h.id);
      row.current!.dataset.sliding = "";
    }
    const at = count(e.clientX, h.mids);
    lay(at);
    const near = Math.round(at);
    if (near === h.near) return;
    h.near = near;
    mark(near);
    navigator.vibrate?.(5);
    onShow(family[near]);
  };
  const up = (e: Touch) => {
    const h = hold.current;
    if (!h || e.pointerId !== h.id) return;
    hold.current = null;
    if (!h.on) return;
    slid.current = performance.now();
    delete row.current!.dataset.sliding;
    lay(null);
    onColour(family[h.near]);
  };
  const take = (i: number) => {
    onShow(family[i]);
    if (family[i] !== piece) onColour(family[i]);
  };
  return (
    <div
      ref={row}
      className="ca-stones"
      role="radiogroup"
      aria-label="Stone colour"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onClickCapture={(e) => {
        if (performance.now() - slid.current >= 400) return;
        e.stopPropagation();
        e.preventDefault();
      }}
      /* A thumb that rests on a stone is about to slide, and asks for nothing else. */
      onContextMenu={(e) => hold.current && e.preventDefault()}
      onKeyDown={(e) => {
        const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        const i = (family.indexOf(piece) + by + family.length) % family.length;
        take(i);
        stones()[i].focus({ preventScroll: true });
      }}
    >
      {family.map((p, i) => (
        <To key={p.handle} to={pageOf(p)} role="radio" draggable={false} tabIndex={p === piece ? 0 : -1} aria-checked={p === piece} aria-label={p.colour ?? p.name} onGo={() => take(i)}>
          <img src={p.link} alt={p.name} width={84} height={153} fetchPriority="high" draggable={false} />
        </To>
      ))}
    </div>
  );
};

export default Stones;
