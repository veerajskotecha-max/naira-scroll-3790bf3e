import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent as Touch } from "react";
import { Cross, fieldOf, Pic } from "./bits";
import { calm } from "./film";
import { flood } from "./flood";
import type { Spot } from "./Stones";
import type { Photo, Piece } from "./types";
import { useOver } from "./useOver";

/* The photographs as they were taken, uncropped and side by side at one height. */
export const PhotoRow = ({ piece, onOpen }: { piece: Piece; onOpen: (at: number, from: Spot) => void }) =>
  !piece.photos?.length ? null : (
    <section className="cl-row" aria-label={`Photographs of the ${piece.name}`}>
      <ul key={piece.handle} tabIndex={-1}>
        {piece.photos.map((p, i) => (
          <li key={p.src} style={{ aspectRatio: `1 / ${p.ar}` }}>
            <button type="button" onClick={(e) => onOpen(i, { x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 })} aria-label={`${p.say}. Open it full screen`}>
              <Pic src={p.src} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );

export type Shown = null | { at: number; from: Spot };
/** Where the photo itself is drawn inside its box. */
const drawn = (el: Element, ar: number) => {
  const r = el.getBoundingClientRect();
  const w = Math.min(r.width, r.height / ar);
  return { x: r.x + r.width / 2, y: r.y + r.height / 2, w };
};

/*
  The photographs. The one she touched fills the screen, and they are one long
  strip that is drawn along with the thumb; a tap shows all of it, another
  fills the screen again. A still begins with the whole piece. A pull downwards puts them away.
*/
const Photos = ({ shown, piece, onClose }: { shown: Shown; piece: Piece; onClose: () => void }) => {
  const [here, setHere] = useState<Shown>(null);
  const [going, setGoing] = useState(false);
  const [at, setAt] = useState(0);
  const [whole, setWhole] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLUListElement>(null);
  const from = useRef<{ i: number; x: number; y: number; w: number } | null>(null);
  const pull = useRef<{ id: number; x: number; y: number; t: number; by: number; on: boolean } | null>(null);
  const photos = piece.photos ?? [];
  /* The photo she was cut from has the jewel where she wears it, the others in their middle. */
  const middle = (p: Photo) => (p.of === "worn" && Math.abs(p.ar - piece.her.ar) < 0.01 ? piece.her.fx : 0.5);
  const spot = (i: number) => {
    const li = rail.current!.children[i] as HTMLElement;
    return li.offsetLeft + li.offsetWidth * (whole ? 0.5 : middle(photos[i])) - rail.current!.clientWidth / 2;
  };
  useEffect(() => {
    if (shown) {
      setGoing(false);
      setWhole(photos[shown.at]?.of === "still");
      setAt(shown.at);
      setHere(shown);
    } else if (here) {
      setGoing(true);
      const t = window.setTimeout(() => setHere(null), calm() ? 0 : 260);
      return () => clearTimeout(t);
    }
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps
  useOver(!!here, box, onClose);
  useLayoutEffect(() => {
    if (!here) return;
    const el = box.current!;
    rail.current!.scrollTo({ left: spot(here.at), behavior: "instant" as ScrollBehavior });
    if (calm()) el.animate([{ opacity: 0 }, { opacity: 1 }], 200);
    else flood(el, { ...here.from, w: innerWidth, h: innerHeight });
  }, [here]); // eslint-disable-line react-hooks/exhaustive-deps
  /* The photo that was tapped goes from the size it had to the size it has now. */
  useLayoutEffect(() => {
    const was = from.current;
    from.current = null;
    if (!was || !here) return;
    rail.current!.scrollTo({ left: spot(was.i), behavior: "instant" as ScrollBehavior });
    if (calm()) return;
    const img = rail.current!.children[was.i].querySelector("img");
    if (!img) return;
    const now = drawn(img, photos[was.i].ar);
    img.animate([{ transform: `translate(${was.x - now.x}px,${was.y - now.y}px) scale(${was.w / now.w})` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" });
  }, [whole]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!here) return null;
  const go = (by: number) => {
    const to = Math.max(0, Math.min(photos.length - 1, at + by));
    rail.current!.scrollTo({ left: spot(to), behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  };
  const tap = (e: MouseEvent<HTMLElement>, i: number) => {
    const img = e.currentTarget.querySelector("img");
    if (!img) return go(i - at);
    from.current = { i, ...drawn(img, photos[i].ar) };
    setAt(i);
    setWhole(!whole);
  };
  const move = (e: Touch) => {
    const p = pull.current;
    if (!p || p.id !== e.pointerId) return;
    const [dx, dy] = [e.clientX - p.x, e.clientY - p.y];
    if (!p.on) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) return void (pull.current = null);
      if (dy < 12) return;
      p.on = true;
      p.y += 12;
    }
    p.by = Math.max(0, e.clientY - p.y);
    box.current!.style.transform = `translateY(${p.by}px)`;
  };
  const drop = (e: Touch) => {
    const p = pull.current;
    pull.current = null;
    if (!p?.on) return;
    const fast = p.by / Math.max(1, e.timeStamp - p.t);
    if (e.type === "pointerup" && (p.by > 90 || (fast > 0.45 && p.by > 24))) return onClose();
    const el = box.current!;
    el.style.transform = "";
    el.animate([{ transform: `translateY(${p.by}px)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" });
  };
  return (
    <div
      ref={box}
      className="cl-view"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Photographs of the ${piece.name}`}
      data-going={going || undefined}
      style={fieldOf(piece)}
      onKeyDown={(e) => {
        const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        go(by);
      }}
      onPointerDown={(e) => {
        const large = (window.visualViewport?.scale ?? 1) > 1.02;
        e.currentTarget.toggleAttribute("data-large", large);
        if (e.isPrimary && e.pointerType === "touch" && !large) pull.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, by: 0, on: false };
      }}
      onPointerMove={move}
      onPointerUp={drop}
      onPointerCancel={drop}
    >
      <ul
        ref={rail}
        data-whole={whole || undefined}
        onScroll={(e) => {
          const el = e.currentTarget;
          const mid = el.scrollLeft + el.clientWidth / 2;
          const i = [...el.children].findIndex((li) => (li as HTMLElement).offsetLeft + (li as HTMLElement).offsetWidth > mid);
          if (i >= 0 && i !== at) setAt(i);
        }}
      >
        {photos.map((p, i) => (
          <li key={p.src} style={whole ? undefined : { aspectRatio: `1 / ${p.ar}` }}>
            <button type="button" onClick={(e) => tap(e, i)} aria-label={`${p.say}. ${whole ? "Fill the screen with it" : "Show all of it"}`}>
              {Math.abs(i - at) < 2 && <Pic src={p.src} />}
            </button>
          </li>
        ))}
      </ul>
      <p className="cl-view__at" role="status">
        <span className="cl-sr">Photograph </span>
        {at + 1} / {photos.length}
      </p>
      <button type="button" className="cl-x" onClick={onClose} aria-label="Close the photographs">
        <Cross />
      </button>
    </div>
  );
};

export default Photos;
