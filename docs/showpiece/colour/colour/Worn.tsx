import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MutableRefObject } from "react";
import { Cross, fieldOf, Pic } from "./bits";
import { dress, seated, type Sitting } from "./dress";
import { calm, inBand } from "./film";
import { flood } from "./flood";
import { rupees } from "./sums";
import { PLACES, type Her, type Piece, type Place } from "./types";

/*
  She wears the whole set. With the third piece the strips draw together into
  one photograph of her: the necklace's own, the earring gone up to her ear,
  the arm with the bracelet come forward. From then on another piece is put on
  her with a tap, and she is never taken apart again.
*/
export type Trio = Record<Place, Piece>;
/** Whether there is a photo of each that can be put together with the others. */
export const wearable = (t: Partial<Trio> | null): t is Trio => !!(t?.ear?.her.lobe && t.neck?.her.bust && t.hand?.her.arm);
/** Another piece for a place, and what it comes to in the set. */
export type Choice = { piece: Piece; share: number; held: boolean };

const partsOf = (t: Trio) => [t.neck.her.on, t.ear.her.lobe!.src, t.hand.her.arm!.src];
const come = new Map<string, Promise<void>>();
/** Fetches a photo and has it ready to be drawn. */
const ready = (src: string) => {
  let on = come.get(src);
  if (!on) {
    const photo = new Image();
    photo.src = src;
    on = photo.decode();
    come.set(src, on);
    on.catch(() => come.delete(src));
  }
  return on;
};
/** What a piece needs to be put on her, ahead of time. */
export const partOf = ({ her }: Piece) => her.lobe?.src ?? her.arm?.src;

type Sheet = { id: number; trio: Trio; seat: Sitting; own: Piece; by: Place | "strips" | null };
const SLOT: Record<Place, number> = { ear: 0, neck: 1, hand: 2 };
const FOLD = "cubic-bezier(.6,.02,.12,1)";
const keyOf = (t: Trio | null) => (t ? PLACES.map((p) => t[p].handle).join() : "");

/** From the three strips into the one photo. Answers with the runs, which can be played backwards. */
const gather = (el: HTMLElement, { trio, seat }: Sheet, w: number, h: number, back: boolean) => {
  const [her, ear, hand] = [...el.children] as HTMLElement[];
  const strip = h / 3;
  const at = (place: Place) => {
    const it = trio[place].her;
    const f = inBand(it, place, w, strip);
    const [x0, y0, x1, y1] = it.gem.box;
    return { f, x: f.x + it.fx * f.w, y: SLOT[place] * strip + f.y + it.fy * f.w * it.ar, wide: (x1 - x0) * f.w, high: (y1 - y0) * f.w * it.ar };
  };
  const [e, n, a] = [at("ear"), at("neck"), at("hand")];
  const { lobe } = trio.ear.her as Required<Her>;
  const { arm } = trio.hand.her as Required<Her>;
  /* Drawn as large as it is in its strip. */
  const big = e.high / ((lobe.w * lobe.ar - 1.4) * seat.s);
  const near = a.wide / (2 * arm.r[0] * seat.s);
  const how = (ms: number, delay: number): KeyframeAnimationOptions => ({ duration: back ? ms * 0.55 : ms, delay: back ? 0 : delay, easing: FOLD, fill: "both", direction: back ? "reverse" : "normal" });
  return [
    her.animate([{ clipPath: `inset(${strip}px 0 ${strip}px 0)` }, { clipPath: "inset(0px 0 0px 0)" }], how(780, 0)),
    her.firstElementChild!.animate([{ transform: `translate3d(${n.f.x}px,${strip + n.f.y}px,0) scale(${n.f.w / seat.her.w})` }, { transform: seated(seat.her).transform }], how(780, 0)),
    ear.animate([{ transform: `translate3d(${e.x - seat.at.ear[0]}px,${e.y - seat.at.ear[1]}px,0) scale(${big})` }, { transform: "none" }], how(780, 40)),
    hand.animate([{ transform: `translate3d(${a.x - seat.at.hand[0]}px,${a.y - seat.at.hand[1]}px,0) rotate(${-(seat.hand.turn ?? 0)}deg) scale(${near})` }, { transform: "none" }], how(820, 60)),
    hand.animate([{ opacity: 0 }, { opacity: 1, offset: 0.42 }, { opacity: 1 }], how(820, 60)),
  ];
};

const SheetView = memo(({ sheet, w, h, back, onDone, onGone }: { sheet: Sheet; w: number; h: number; back: boolean; onDone: (id: number) => void; onGone: () => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const { trio, seat, by, own, id } = sheet;
  const lobe = trio.ear.her.lobe!;
  useLayoutEffect(() => {
    const el = box.current!;
    let runs: Animation[];
    if (back) runs = calm() ? [el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "both" })] : gather(el, sheet, w, h, true);
    else if (!by) return void onDone(id);
    else if (calm()) runs = [el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease" })];
    else if (by === "strips") runs = gather(el, sheet, w, h, false);
    else {
      const [x, y] = seat.at[by];
      runs = [flood(el, { x, y, w, h }, by === "neck" ? 620 : 560, by === "neck" ? 40 : 22)];
    }
    /* An earring that was just put on swings; a stud sits still. */
    if (!back && !calm() && lobe.at[1] < 0.35 && (by === "strips" || by === "ear"))
      el.children[1].firstElementChild!.animate([0, -11, 8, -5, 3, -1, 0].map((turn) => ({ transform: `rotate(${turn * (seat.ear.flip ? -1 : 1)}deg)` })), { duration: 1500, delay: by === "strips" ? 520 : 60, easing: "ease-in-out" });
    let off = false;
    Promise.all(runs.map((r) => r.finished)).then(
      () => !off && (back ? onGone() : onDone(id)),
      () => {},
    );
    return () => {
      off = true;
      runs.forEach((r) => r.cancel());
    };
  }, [back]); // eslint-disable-line react-hooks/exhaustive-deps
  /* Her photo is narrower than a wide screen: there its sides go over into the ground. */
  const soft = (from: number, to: number) => {
    const wide = 2.4 * seat.s;
    const image = `linear-gradient(90deg,transparent ${from.toFixed(1)}px,#000 ${(from + wide).toFixed(1)}px,#000 ${(to - wide).toFixed(1)}px,transparent ${to.toFixed(1)}px)`;
    return seat.sides && ({ WebkitMaskImage: image, maskImage: image } as CSSProperties);
  };
  const hook = seat.ear;
  return (
    <div ref={box} className="cl-worn__sheet" style={fieldOf(own)}>
      <span className="cl-worn__her">
        <img src={trio.neck.her.on} alt="" draggable={false} style={{ ...seated(seat.her), ...soft(0, seat.her.w) }} />
      </span>
      <span style={{ transformOrigin: seat.at.ear.map((n) => `${n}px`).join(" ") }}>
        {/* It hangs from the point where her ear is pierced. */}
        <span style={{ transformOrigin: `${hook.x + (hook.flip ? 1 - lobe.at[0] : lobe.at[0]) * hook.w}px ${hook.y + lobe.at[1] * hook.h}px` }}>
          <img src={lobe.src} alt="" draggable={false} style={seated(seat.ear)} />
        </span>
      </span>
      <span style={{ transformOrigin: seat.at.hand.map((n) => `${n}px`).join(" "), ...(seat.sides && soft(...seat.sides)) }}>
        <img src={trio.hand.her.arm!.src} alt="" draggable={false} style={seated(seat.hand)} />
      </span>
    </div>
  );
});
SheetView.displayName = "WornSheet";

const PLACE: Record<Place, string> = { ear: "Ear", neck: "Neck", hand: "Wrist" };
const Up = ({ on }: { on: boolean }) => (
  <svg className="cl-worn__up" data-on={on || undefined} viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
    <path d="M2 8l4-4 4 4" />
  </svg>
);

/** Where on the screen a piece is on her, once she wears all three. */
export type Spots = (place: Place) => { x: number; y: number } | null;

const Worn = ({ trio, own, w, h, choices, spots, onChoose, onOff }: {
  /** What she wears in all three places, or null while one of them is open. */
  trio: Trio | null;
  /** The piece whose page this is. */
  own: Piece;
  w: number;
  h: number;
  /** For each place what she can be shown in, the one she wears among them. */
  choices: Partial<Record<Place, Choice[]>>;
  spots: MutableRefObject<Spots>;
  onChoose: (place: Place, piece: Piece) => void;
  onOff: (place: Place) => void;
}) => {
  const root = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [still, setStill] = useState(false);
  const [open, setOpen] = useState<Place | null>(null);
  const count = useRef(0);
  const now = useRef<Sheet[]>(sheets);
  now.current = sheets;
  const key = keyOf(trio);
  const last = sheets[sheets.length - 1];
  /* These three do not go together in this box: then she stays in her strips. */
  const [not, setNot] = useState("");
  const back = (!trio || not === key) && sheets.length > 0;

  useEffect(() => {
    if (!trio) return setOpen(null);
    const low = h - foot.current!.offsetTop;
    const seat = dress(trio.neck.her.bust!, trio.neck.her.ar, trio.ear.her.lobe!, trio.hand.her.arm!, w, h, low);
    setNot(seat ? "" : key);
    if (!seat) return;
    let on = true;
    Promise.all(partsOf(trio).map(ready)).then(
      () => {
        if (!on) return;
        const was = now.current[now.current.length - 1];
        /* The same three in a box of another size: they only move. */
        const by = !was ? "strips" : PLACES.find((p) => was.trio[p] !== trio[p]) ?? null;
        setSheets((all) => [...(by ? all.slice(-2) : []), { id: ++count.current, trio, seat, own, by }]);
      },
      () => {},
    );
    return () => {
      on = false;
    };
  }, [key, w, h]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = useCallback((id: number) => {
    setSheets((all) => all.filter((s) => s.id >= id));
    setStill(true);
  }, []);
  const gone = useCallback(() => {
    setSheets([]);
    setStill(false);
  }, []);
  /* The strips are under her, and out of reach while she is whole. */
  const whole = still && !back && sheets.length > 0;
  useLayoutEffect(() => {
    const box = root.current!.parentElement!;
    box.toggleAttribute("data-worn", whole);
    [...box.children].forEach((c) => c !== root.current && c.toggleAttribute("inert", whole));
  }, [whole]);

  useEffect(() => {
    spots.current = (place) => {
      if (!whole) return null;
      const r = root.current!.querySelector(".cl-worn__move")!.getBoundingClientRect();
      return { x: r.left + last.seat.at[place][0], y: r.top + last.seat.at[place][1] };
    };
    return () => void (spots.current = () => null);
  }, [whole, last, spots]);

  /* The rail opens with the piece she wears in the middle. */
  const worn = open && last?.trio[open];
  useLayoutEffect(() => {
    const el = rail.current;
    const it = el?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (el && it) el.scrollLeft = it.offsetLeft + it.offsetWidth / 2 - el.clientWidth / 2;
  }, [open]);

  if (!last)
    return (
    <div ref={root} className="cl-worn" data-none="">
      <div ref={foot} className="cl-worn__foot" />
    </div>
  );
  const many = (place: Place) => (choices[place]?.length ?? 0) > 1;
  const list = open ? choices[open] ?? [] : [];
  return (
    <div ref={root} className="cl-worn" data-still={whole || undefined} data-open={open ?? undefined}>
      <div
        className="cl-worn__move"
        onClick={(e) => {
          if (!whole) return;
          /* A tap on a piece is a tap on its place. */
          const r = e.currentTarget.getBoundingClientRect();
          const far = (p: Place) => Math.hypot(e.clientX - r.left - last.seat.at[p][0], e.clientY - r.top - last.seat.at[p][1]);
          const place = [...PLACES].sort((a, b) => far(a) - far(b))[0];
          setOpen(far(place) < 84 && many(place) && open !== place ? place : null);
        }}
        role="img"
        aria-label={`She wears the ${last.trio.ear.name}, the ${last.trio.neck.name} and the ${last.trio.hand.name}`}
      >
        {sheets.map((s) => (
          <SheetView key={s.id} sheet={s} w={w} h={h} back={back && s === last} onDone={done} onGone={gone} />
        ))}
      </div>
      <span className="cl-worn__shade" aria-hidden="true" />
      <div className="cl-worn__rail" ref={rail} id="cl-worn-rail" role="group" aria-label={open ? `Another one for her ${PLACE[open].toLowerCase()}` : undefined} {...(open ? {} : { inert: "" })}>
        {list.map(({ piece: p, share, held }) => (
          <button key={p.handle} type="button" aria-pressed={p === worn} style={fieldOf(p)} onClick={() => p !== worn && onChoose(open!, p)} aria-label={`${p.name}, ${held ? "in your bag" : rupees(share)}`}>
            <span>
              <Pic src={p.whole.src} />
            </span>
            <small>{held ? "In bag" : rupees(share)}</small>
          </button>
        ))}
        {open && open !== own.place && !list.find((c) => c.piece === worn)?.held && (
          <button type="button" className="cl-worn__off" onClick={() => onOff(open)} aria-label={`Take the ${worn?.name} off`}>
            <span>
              <Cross />
            </span>
            <small>Take off</small>
          </button>
        )}
      </div>
      <div ref={foot} className="cl-worn__foot">
        {worn && (
          <p key={worn.handle}>
            {worn.name}
            {worn.size && <small>{worn.size}</small>}
          </p>
        )}
        <div>
          {PLACES.map((place) => {
            const p = last.trio[place];
            const it = choices[place]?.find((c) => c.piece === p);
            return (
              <button key={place} type="button" disabled={!many(place)} aria-expanded={many(place) ? open === place : undefined} aria-controls={many(place) ? "cl-worn-rail" : undefined} onClick={() => setOpen(open === place ? null : place)}>
                <span className="cl-sr">{p.name}, </span>
                {place === "hand" && /ring$/i.test(p.name) ? "Finger" : PLACE[place]} <b>{it?.held ? "In bag" : rupees(it?.share ?? p.price)}</b>
                {many(place) && <Up on={open === place} />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default memo(Worn);
