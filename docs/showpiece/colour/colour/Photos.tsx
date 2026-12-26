import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent as Touch } from "react";
import { Cross, fieldOf, Pic } from "./bits";
import { calm } from "./film";
import { flood } from "./flood";
import type { Spot } from "./Stones";
import type { Photo, Piece } from "./types";
import { useOver } from "./useOver";

export type Shown = null | { at: number; from: Spot };
/** Air on both sides of the jewel, as a share of the photo's width. */
const AIR = 0.035;
/** How close a photo is, and where its jewel stands. */
const placed = ({ ar, span: [a, b] }: Photo) =>
  ({
    "--ar": ar,
    "--span": Math.min(1, b - a + AIR * 2),
    "--mid": (a + b) / 2,
  }) as CSSProperties;

/*
  The photographs, one a screen, each from side to side, as close as its jewel
  allows, and lying on the piece's own colour like a print. A tap goes
  twice as near, to the spot she touched, and there the photo is moved with
  the thumb; another tap steps back. A pull downwards puts them away.
*/
const Photos = ({ shown, piece, onClose }: { shown: Shown; piece: Piece; onClose: () => void }) => {
  const [here, setHere] = useState<Shown>(null);
  const [going, setGoing] = useState(false);
  const [at, setAt] = useState(0);
  const [near, setNear] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLUListElement>(null);
  const from = useRef<{ i: number; r: DOMRect; x: number; y: number } | null>(null);
  const turned = useRef(0);
  const pull = useRef<{ id: number; x: number; y: number; t: number; by: number; on: boolean } | null>(null);
  const photos = piece.photos ?? [];
  const spot = (i: number) => (rail.current!.children[i] as HTMLElement).offsetLeft;
  useEffect(() => {
    if (shown) {
      setGoing(false);
      setNear(false);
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
  /* The photo that was tapped goes from where it was to where it is now, and the spot she touched stays under her finger. */
  useLayoutEffect(() => {
    const was = from.current;
    from.current = null;
    if (!was || !here) return;
    const li = rail.current!.children[was.i];
    const img = li.querySelector("img");
    if (!img) return;
    const { width, height } = img.getBoundingClientRect();
    li.scrollTo({ left: ((was.x - was.r.x) / was.r.width) * width - was.x, top: ((was.y - was.r.y) / was.r.height) * height - was.y, behavior: "instant" as ScrollBehavior });
    if (calm()) return;
    const now = img.getBoundingClientRect();
    img.animate([{ transformOrigin: "0 0", transform: `translate(${was.r.x - now.x}px,${was.r.y - now.y}px) scale(${was.r.width / now.width})` }, { transformOrigin: "0 0", transform: "none" }], { duration: 340, easing: "cubic-bezier(.2,.8,.2,1)" });
  }, [near]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!here) return null;
  const go = (by: number) => {
    const to = Math.max(0, Math.min(photos.length - 1, at + by));
    setNear(false);
    rail.current!.scrollTo({ left: spot(to), behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  };
  const tap = (e: MouseEvent<HTMLElement>, i: number) => {
    const img = e.currentTarget.querySelector("img");
    /* The second of two quick taps belongs to the first. */
    if (!img || e.timeStamp - turned.current < 420) return;
    turned.current = e.timeStamp;
    const r = img.getBoundingClientRect();
    from.current = { i, r, x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 };
    setNear(!near);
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
      data-near={near || undefined}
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
        if (e.isPrimary && e.pointerType === "touch" && !large && !near) pull.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, by: 0, on: false };
      }}
      onPointerMove={move}
      onPointerUp={drop}
      onPointerCancel={drop}
    >
      <ul
        ref={rail}
        onScroll={(e) => {
          const el = e.currentTarget;
          const mid = el.scrollLeft + el.clientWidth / 2;
          const i = [...el.children].findIndex((li) => (li as HTMLElement).offsetLeft + (li as HTMLElement).offsetWidth > mid);
          if (i >= 0 && i !== at) setAt(i);
        }}
      >
        {photos.map((p, i) => (
          <li key={p.src} style={placed(p)} data-near={(near && i === at) || undefined}>
            <button type="button" onClick={(e) => tap(e, i)} aria-label={`${p.say}. ${near ? "Step back" : "Go nearer"}`}>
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
