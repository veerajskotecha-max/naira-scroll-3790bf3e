import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent as Touch } from "react";
import { andRecoloured, Arrow, Cross, Pic, Recoloured } from "./bits";
import { calm } from "./film";
import { standOf } from "./Jewel";
import type { Piece } from "./types";
import { useOver } from "./useOver";

const now = "instant" as ScrollBehavior;

/*
  The photographs, one a screen, on white. A tap goes twice as near, to the
  spot she touched, and there the photo is moved with the thumb; another tap
  steps back. A pull downwards puts them away.
*/
const Photos = ({ shown, piece, onClose }: { /** Which one to begin with, or null. */ shown: number | null; piece: Piece; onClose: () => void }) => {
  const [here, setHere] = useState<number | null>(null);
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
    if (shown !== null) {
      setGoing(false);
      setNear(false);
      setAt(shown);
      setHere(shown);
    } else if (here !== null) {
      setGoing(true);
      const t = window.setTimeout(() => setHere(null), calm() ? 0 : 220);
      return () => clearTimeout(t);
    }
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps
  useOver(here !== null, box, onClose);
  useLayoutEffect(() => {
    if (here !== null) rail.current!.scrollTo({ left: spot(here), behavior: now });
  }, [here]);
  /* The photo that was tapped goes from where it was to where it is now, and the spot she touched stays under her finger. */
  useLayoutEffect(() => {
    const was = from.current;
    from.current = null;
    if (!was || here === null) return;
    const li = rail.current!.children[was.i];
    const imgs = [...li.querySelectorAll("img")];
    if (!imgs.length) return;
    const { width, height } = imgs[0].getBoundingClientRect();
    li.scrollTo({ left: ((was.x - was.r.x) / was.r.width) * width - was.x, top: ((was.y - was.r.y) / was.r.height) * height - was.y, behavior: now });
    if (calm()) return;
    const is = imgs[0].getBoundingClientRect();
    imgs.forEach((img) => img.animate([{ transformOrigin: "0 0", transform: `translate(${was.r.x - is.x}px,${was.r.y - is.y}px) scale(${was.r.width / is.width})` }, { transformOrigin: "0 0", transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }));
  }, [near]); // eslint-disable-line react-hooks/exhaustive-deps
  if (here === null) return null;
  const go = (by: number) => {
    const to = Math.max(0, Math.min(photos.length - 1, at + by));
    setNear(false);
    rail.current!.scrollTo({ left: spot(to), behavior: calm() ? now : "smooth" });
  };
  const tap = (e: MouseEvent<HTMLElement>, i: number) => {
    const img = e.currentTarget.querySelector("img");
    /* The second of two quick taps belongs to the first. */
    if (!img || e.timeStamp - turned.current < 420) return;
    turned.current = e.timeStamp;
    from.current = { i, r: img.getBoundingClientRect(), x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 };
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
      className="ca-view"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Photographs of the ${piece.name}`}
      data-going={going || undefined}
      data-near={near || undefined}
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
          <li key={p.src} style={{ "--ar": p.ar, ...(p.of === "close" && standOf(piece)) } as CSSProperties} data-of={p.of} data-run={p.run} data-near={(near && i === at) || undefined}>
            <button type="button" onClick={(e) => tap(e, i)} aria-label={`${p.say}${andRecoloured(p.src)}. ${near ? "Step back" : "Go nearer"}`}>
              {Math.abs(i - at) < 2 && p.shade && <Pic src={p.shade} />}
              {Math.abs(i - at) < 2 && <Pic src={p.src} />}
              <Recoloured src={p.src} large />
            </button>
          </li>
        ))}
      </ul>
      <p className="ca-view__at" role="status" data-gone={near || undefined}>
        <span className="ca-sr">Photograph </span>
        {at + 1} / {photos.length}
      </p>
      {photos.length > 1 && !near && (
        <div className="ca-view__ways">
          <button type="button" disabled={at === 0} onClick={() => go(-1)} aria-label="The one before">
            <Arrow back />
          </button>
          <button type="button" disabled={at === photos.length - 1} onClick={() => go(1)} aria-label="The next one">
            <Arrow />
          </button>
        </div>
      )}
      <button type="button" className="ca-x" onClick={onClose} aria-label="Close the photographs">
        <Cross />
      </button>
    </div>
  );
};

export default Photos;
