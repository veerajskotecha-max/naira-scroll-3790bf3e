import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MutableRefObject, type PointerEvent } from "react";
import NairaWordmark from "@/components/NairaWordmark";
import { Cross, fieldOf, oneLine, Pic, sizeOf, wideOf } from "./bits";
import { dress, posterOf, seated, type Poster, type Seat, type Sitting } from "./dress";
import { calm, inBand } from "./film";
import { flood } from "./flood";
import Roll from "./Roll";
import { rupees } from "./sums";
import { PLACES, type Piece, type Place } from "./types";

/*
  She wears the whole set. With the third piece the strip of her necklace
  opens, up and down, into one photograph of her: the earring is at her ear,
  the arm with the bracelet before her. From then on the thumb dresses her:
  drawn across her ear, her neck or her wrist it brings on the next piece,
  with a clean edge that stays under it. Or she takes one from the row.

  The first time she wears all three everything else leaves the screen: she
  rises to its top, a light goes off at her ear, her neck and her wrist, and
  with each the name of the piece, as large as on its own page. Then the names
  fold away and the page is back. A tap on her brings them again.
*/
export type Trio = Record<Place, Piece>;
/** Whether there is a photo of each that can be put together with the others. */
export const wearable = (t: Partial<Trio> | null): t is Trio => !!(t?.ear?.her.lobe && t.neck?.her.bust && t.hand?.her.arm);
/** A piece for a place, and what the total grows by with it. */
export type Choice = { piece: Piece; adds: number; held: boolean };

/** The three photos she is put together from. */
export const photosOf = (t: Trio) => [t.neck.her.on, t.ear.her.lobe!.src, t.hand.her.arm!.src];
const come = new Map<string, Promise<void>>();
const drawn = new Set<string>();
/** Whether a photo could be drawn this very moment. */
export const there = (src: string) => drawn.has(src);
/** Fetches a photo and has it ready to be drawn. */
export const ready = (src: string) => {
  let on = come.get(src);
  if (!on) {
    const photo = new Image();
    photo.src = src;
    on = photo.decode();
    come.set(src, on);
    on.then(
      () => drawn.add(src),
      () => come.delete(src),
    );
  }
  return on;
};
/** What a piece needs to be put on her, ahead of time. */
export const partOf = ({ her }: Piece) => her.lobe?.src ?? her.arm?.src;

/* `by`: how it comes on: out of the strips, from the piece that was changed, or with the thumb; that one is not hers yet. */
type Sheet = { id: number; trio: Trio; seat: Sitting; own: Piece; w: number; h: number; by: Place | "strips" | "thumb" | null; hers?: boolean };
const FOLD = "cubic-bezier(.6,.02,.12,1)";
const [SHORT, LONG] = [520, 680]; // how long she takes to open, alone and as the poster
const keyOf = (t: Trio | null) => (t ? PLACES.map((p) => t[p].handle).join() : "");

/** On the poster her photo goes on over the upper edge of its box and under the lower one, as far as it reaches. */
const [OVER, UNDER] = [220, 90];
/** Out of the strip of her necklace: the finished photo lies over it, as large as she is there, and opens up and down while it grows. Answers with the runs, which can be played backwards. On the poster the box itself stands higher and larger already, which is reckoned back. */
const open_ = (el: HTMLElement, { trio, seat, w, h }: Sheet, back: boolean, poster?: { k: number; up: number } | null) => {
  const strip = h / 3;
  const all = el.firstElementChild as HTMLElement;
  const f = inBand(trio.neck.her, "neck", w, strip);
  const { k: K, up } = poster ?? { k: 1, up: 0 };
  const k = f.w / seat.her.w;
  const x = (f.x - k * seat.her.x + (w / 2) * (K - 1)) / K;
  const y = (strip + f.y - k * seat.her.y + up) / K;
  const cut = [(strip + up) / K, h - (2 * strip + up) / K].map((n) => n.toFixed(1));
  const how: KeyframeAnimationOptions = { duration: back ? 340 : poster ? LONG : SHORT, easing: FOLD, fill: "both", direction: back ? "reverse" : "normal" };
  return [
    el.animate([{ clipPath: `inset(${cut[0]}px 0 ${cut[1]}px 0)` }, { clipPath: `inset(${poster ? -OVER : 0}px 0 ${poster ? -UNDER : 0}px 0)` }], how),
    all.animate([{ transform: `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(k / K).toFixed(5)})` }, { transform: "translate3d(0,0,0) scale(1)" }], how),
    /* In the strip she stood in the necklace's colour, here she stands in the page's. */
    all.querySelector(".cl-worn__was")!.animate([{ opacity: 1 }, { opacity: 0 }], { ...how, easing: "ease" }),
  ];
};

/* A light goes off at a piece: for a moment the photo there is brighter. */
const Flash = ({ src, seat, at: [x, y], r, i }: { src: string; seat: Seat; at: [number, number]; r: number; i: number }) => {
  const image = `radial-gradient(circle ${r.toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px,#000 22%,transparent)`;
  return (
    <span className="cl-worn__flash" style={{ "--i": i, WebkitMaskImage: image, maskImage: image } as CSSProperties}>
      <img src={src} alt="" draggable={false} style={seated(seat)} />
    </span>
  );
};

const SheetView = memo(({ sheet, back, poster, onDone, onGone, onThumb }: { sheet: Sheet; back: boolean; poster: (Poster & { up: number }) | null; onDone: (id: number) => void; onGone: () => void; onThumb: (id: number, el: HTMLElement) => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const { trio, seat, by, own, id, w, h } = sheet;
  const lobe = trio.ear.her.lobe!;
  useLayoutEffect(() => {
    const el = box.current!;
    let runs: Animation[];
    if (back) runs = calm() ? [el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "both" })] : open_(el, sheet, true);
    else if (by === "thumb") return onThumb(id, el);
    else if (!by) return onDone(id);
    else if (calm()) runs = [el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease" })];
    else if (by === "strips") runs = open_(el, sheet, false, poster);
    else {
      const [x, y] = seat.at[by];
      runs = [flood(el, { x, y, w, h }, by === "neck" ? 620 : 560, by === "neck" ? 40 : 22)];
    }
    /* An earring that was just put on swings; a stud sits still. */
    if (!back && !calm() && lobe.at[1] < 0.35 && (by === "strips" || by === "ear"))
      el.querySelector(".cl-worn__hook")!.animate([0, -11, 8, -5, 3, -1, 0].map((turn) => ({ transform: `rotate(${turn * (seat.ear.flip ? -1 : 1)}deg)` })), { duration: 1500, delay: by === "strips" ? 420 : 60, easing: "ease-in-out" });
    let off = false;
    Promise.all(runs.map((r) => r.finished)).then(
      () => {
        if (off) return;
        if (back) return onGone();
        /* She stands: nothing holds her in place any more but her own styles. */
        runs.forEach((r) => r.cancel());
        onDone(id);
      },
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
  const { gem } = trio.neck.her;
  const wide = 5.4 * seat.s;
  return (
    <div ref={box} className="cl-worn__sheet" style={fieldOf(own)}>
      <span className="cl-worn__all">
        <span className="cl-worn__her">
          <span className="cl-worn__was" style={{ background: trio.neck.field }} />
          <img src={trio.neck.her.on} alt="" draggable={false} style={{ ...seated(seat.her), ...soft(0, seat.her.w) }} />
          {poster && <Flash src={trio.neck.her.on} seat={seat.her} at={seat.at.neck} r={wide} i={1} />}
        </span>
        {poster && (
          <span className="cl-worn__names" aria-hidden="true">
            {poster.lines.map(({ text, size, y, front }, i) => !front && <Name_ key={text + i} text={text} i={i} size={size / poster.k} left={w / 2 + (14 - w / 2) / poster.k} top={(y - poster.down) / poster.k} />)}
            {/* Her necklace once more, over the names. */}
            <Pic src={gem.src} style={{ left: seat.her.x + gem.box[0] * seat.her.w, top: seat.her.y + gem.box[1] * seat.her.h, width: (gem.box[2] - gem.box[0]) * seat.her.w, height: (gem.box[3] - gem.box[1]) * seat.her.h }} />
          </span>
        )}
        {/* It hangs from the point where her ear is pierced. */}
        <span className="cl-worn__hook" style={{ transformOrigin: `${hook.x + (hook.flip ? 1 - lobe.at[0] : lobe.at[0]) * hook.w}px ${hook.y + lobe.at[1] * hook.h}px` }}>
          <img src={lobe.src} alt="" draggable={false} style={seated(seat.ear)} />
          {poster && <Flash src={lobe.src} seat={seat.ear} at={seat.at.ear} r={wide} i={0} />}
        </span>
        <span style={seat.sides && soft(...seat.sides)}>
          <img className="cl-worn__arm" src={trio.hand.her.arm!.src} alt="" draggable={false} style={seated(seat.hand)} />
          {poster && <Flash src={trio.hand.her.arm!.src} seat={seat.hand} at={seat.at.hand} r={wide} i={2} />}
        </span>
      </span>
    </div>
  );
});
SheetView.displayName = "WornSheet";

/* One of the names: it comes up from behind the line it stands on. */
const Name_ = ({ text, i, size, left, top }: { text: string; i: number; size: number; left: number; top: number }) => (
  <span className="cl-worn__name" style={{ left, top, "--i": i } as CSSProperties}>
    <b className="cl-big" style={{ fontSize: size }}>
      {text}
    </b>
  </span>
);

const AIR = 14; // no piece comes closer to the edge of the photo
const PLACE: Record<Place, string> = { ear: "ear", neck: "neck", hand: "hand" };
const STONE = "M20 2H44L62 20V44L44 62H20L2 44V20Z";
/* How long the poster stands, from the tap that made it. */
const STANDS = 3300;
const CATCH = 56; // after so many dots the edge has caught up with the thumb
const Up = ({ on }: { on: boolean }) => (
  <svg className="cl-worn__up" data-on={on || undefined} viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
    <path d="M2 8l4-4 4 4" />
  </svg>
);
/** Where they stand in a box whose lowest part belongs to the row; with the camera where it was, if that can be. */
const sit = (t: Trio, w: number, h: number, low: number, eye?: Sitting["eye"]) => {
  const at = (air: number, from?: Sitting["eye"]) => dress(t.neck.her.bust!, t.neck.her.ar, t.ear.her.lobe!, t.hand.her.arm!, w, h, low, air, from);
  return (eye && (at(AIR, eye) ?? at(0, eye))) ?? at(AIR) ?? at(0);
};
const swing = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Her in all three as she stands on the screen: how she is seated, and in which box. */
export type OnHer = { trio: Trio; seat: Sitting; box: DOMRect };
/** Once she wears all three: where on the screen a piece is on her, and all of her. */
export type Spots = { at: (place: Place) => { x: number; y: number } | null; all: () => OnHer | null };
export const NOWHERE: Spots = { at: () => null, all: () => null };

/** The next piece on its way: which way it comes, where its edge is, and the sheet it is on once its photo is there. */
type Wipe = { place: Place; to: Piece; way: 1 | -1; id: number; el: HTMLElement | null; edge: number; runs: Animation[]; ended?: boolean };
/** A thumb on her: where it went down, where it is, and how fast it goes. */
type Grip = { id: number; x: number; y: number; at: number; when: number; speed: number; on: boolean; deaf?: boolean };

/** The place a point on her belongs to: her arm is her hand's, and otherwise it is the piece that is nearest. */
const placeAt = (seat: Sitting, x: number, y: number): Place => {
  let inside = false;
  seat.arm.forEach(([ax, ay], i) => {
    const [bx, by] = seat.arm[(i + 1) % seat.arm.length];
    if (ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay)) inside = !inside;
  });
  if (inside) return "hand";
  const far = { ear: Math.hypot(x - seat.at.ear[0], y - seat.at.ear[1]), hand: Math.hypot(x - seat.at.hand[0], y - seat.at.hand[1]), neck: Math.hypot(x - seat.at.neck[0], y - seat.at.neck[1]) };
  for (const [cx, a, b] of seat.over) far.neck = Math.min(far.neck, Math.hypot(x - cx, Math.max(a - y, 0, y - b)));
  return [...PLACES].sort((a, b) => far[a] - far[b])[0];
};
const more = (n: number) => (n > 0 ? `+ ${rupees(n)}` : n < 0 ? `− ${rupees(-n)}` : "same price");

const Worn = ({ trio, own, w, h, choices, parts, spots, onChoose, onOff }: {
  /** What she wears in all three places, or null while one of them is open. */
  trio: Trio | null;
  /** The piece whose page this is. */
  own: Piece;
  w: number;
  h: number;
  /** For each place what she can be shown in, the one she wears among them. */
  choices: Partial<Record<Place, Choice[]>>;
  /** What each piece she wears came to. */
  parts: Map<string, number>;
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
  /* Until she has changed one, she is told how. */
  const [taught, setTaught] = useState(false);
  useEffect(() => {
    if (open) setTaught(true);
  }, [open]);
  const count = useRef(0);
  const now = useRef<Sheet[]>(sheets);
  now.current = sheets;
  const key = keyOf(trio);
  /* What she wears; what the thumb brings on is not hers yet. */
  const last = [...sheets].reverse().find((s) => s.by !== "thumb" || s.hers)!;
  /* The poster: made once by itself, and again whenever she is tapped. While it leaves its names are still there. `up`: how far she goes, `rise`: how far the edge under her does. */
  const [poster, setPoster] = useState<(Poster & { up: number; rise: number; id: number }) | null>(null);
  const [leaves, setLeaves] = useState(false);
  const made = useRef(false);
  const show = useCallback((id: number, t: Trio, seat: Sitting) => {
    const el = root.current!;
    const stage = el.closest(".cl-stage")!.getBoundingClientRect();
    if (Math.abs(stage.top) > 2 || w > 640) return false;
    const low = foot.current!.offsetTop;
    const p = posterOf(seat, PLACES.map((place) => { const text = oneLine(t[place].word ?? ""); return [text, wideOf(text)]; }), w, stage.height);
    if (!p) return false;
    const y = el.getBoundingClientRect().top - stage.top;
    setLeaves(false);
    setPoster({ ...p, up: y - p.down, rise: y + low - p.edge, id });
    return true;
  }, [w]);
  const end = useCallback(() => setLeaves(true), []);
  useLayoutEffect(() => {
    const page = root.current!.closest(".cl")!;
    if (poster) page.setAttribute("data-poster", leaves ? "leaves" : "stands");
    else page.removeAttribute("data-poster");
    return () => page.removeAttribute("data-poster");
  }, [poster, leaves]);
  /* It leaves by itself the first time, and at once for a thumb, a key or a scroll. */
  const held = useRef(false);
  useEffect(() => {
    if (!poster) return;
    if (leaves) {
      const run = root.current!.animate([{}, {}], { duration: calm() ? 1 : 560 });
      run.onfinish = () => setPoster(null);
      return () => run.cancel();
    }
    const run = held.current ? null : root.current!.animate([{}, {}], { duration: STANDS });
    if (run) run.onfinish = end;
    const off = new AbortController();
    const [on, y] = [{ signal: off.signal, passive: true }, window.scrollY];
    window.addEventListener("pointerdown", (e) => !root.current!.contains(e.target as Node) && end(), on);
    window.addEventListener("keydown", end, on);
    window.addEventListener("scroll", () => Math.abs(window.scrollY - y) > 6 && end(), on);
    return () => {
      off.abort();
      if (run) run.onfinish = null;
      run?.cancel();
    };
  }, [poster, leaves, end]);
  /* These three do not go together in this box: then she stays in her strips. */
  const [not, setNot] = useState("");
  const back = (!trio || not === key) && sheets.length > 0;

  useEffect(() => {
    if (!trio) return setOpen(null);
    const was = now.current[now.current.length - 1];
    /* The thumb has put it on her already. */
    if (was && keyOf(was.trio) === key && was.w === w && was.h === h) return;
    /* Another piece at her ear or on her hand, and all the rest of her stays where it is. */
    const by = !was ? "strips" : PLACES.find((p) => was.trio[p] !== trio[p]) ?? null;
    const seat = sit(trio, w, h, h - foot.current!.offsetTop, by && by !== "strips" && by !== "neck" && was!.w === w && was!.h === h ? was!.seat.eye : undefined);
    setNot(seat ? "" : key);
    if (!seat) return;
    let on = true;
    Promise.all(photosOf(trio).map(ready)).then(
      () => {
        if (!on) return;
        const id = ++count.current;
        /* The same three in a box of another size: they only move. */
        setSheets((all) => [...(by ? all.slice(-2) : []), { id, trio, seat, own, w, h, by }]);
        if (by === "strips" && !made.current && !calm()) {
          held.current = false;
          made.current = show(id, trio, seat);
        } else setPoster(null);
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
    setPoster(null);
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
  /* The page's colour under her comes up from below as she opens, and goes down again when she is taken apart. */
  const some = sheets.length > 0;
  const band = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!some || calm()) return;
    const down = `translate3d(0,${h - foot.current!.offsetTop + 2}px,0)`;
    const there = `translate3d(0,${poster ? -poster.rise : 0}px,0)`;
    const run = back ? band.current!.animate([{ transform: "translate3d(0,0,0)" }, { transform: down }], { duration: 340, easing: FOLD, fill: "both" }) : band.current!.animate([{ transform: down }, { transform: there }], { duration: poster ? LONG : SHORT, easing: FOLD });
    return () => run.cancel();
  }, [some, back]); // eslint-disable-line react-hooks/exhaustive-deps
  /* While another piece is chosen everything moves up as far as the choice is high, so all three stay in sight. */
  useLayoutEffect(() => {
    const box = root.current!.parentElement!;
    box.toggleAttribute("data-her", some);
    box.parentElement!.toggleAttribute("data-tray", !!open && whole);
  }, [some, open, whole]);

  useEffect(() => {
    if (!whole) return;
    const box = () => root.current!.querySelector(".cl-worn__move")!.getBoundingClientRect();
    spots.current = {
      at: (place) => {
        const r = box();
        return { x: r.left + last.seat.at[place][0], y: r.top + last.seat.at[place][1] };
      },
      all: () => ({ trio: last.trio, seat: last.seat, box: box() }),
    };
    return () => void (spots.current = NOWHERE);
  }, [whole, last, spots]);

  /*
    The thumb. Drawn to the left it brings on the next piece, to the right the
    one before: the photo of her with it lies over this one and is uncovered up
    to an edge, which comes from the side and stays under the thumb. Let go
    past a third of the way, or with a flick, and it is hers; before that the
    edge goes back.
  */
  const line = useRef<HTMLSpanElement>(null);
  const wipe = useRef<Wipe | null>(null);
  const grip = useRef<Grip | null>(null);
  const swiped = useRef(false);
  /* What it brings is said in the row, in the place of the one she wears. */
  const [brings, setBrings] = useState<{ place: Place; word: string; more: string; y: number } | null>(null);
  const cut = (way: 1 | -1, x: number) => (way > 0 ? `inset(0 0 0 ${x.toFixed(1)}px)` : `inset(0 ${(w - x).toFixed(1)}px 0 0)`);
  const put = (x: number) => {
    const it = wipe.current;
    if (!it) return;
    it.edge = x;
    if (it.el) it.el.style.clipPath = cut(it.way, x);
    if (line.current) line.current.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
  };
  const onThumb = useCallback((id: number, el: HTMLElement) => {
    const it = wipe.current;
    if (it?.id !== id) return;
    it.el = el;
    put(it.edge);
  }, [w]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (brings && wipe.current) put(wipe.current.edge);
  }, [brings]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Lays the next one over her, all of it covered yet. Answers whether there is one. */
  const bring = (place: Place, way: 1 | -1, y = last.seat.at[place][1]) => {
    const all = choices[place] ?? [];
    const i = all.findIndex((c) => c.piece === last.trio[place]);
    for (let n = 1; n < all.length; n++) {
      const to = all[(((i + way * n) % all.length) + all.length) % all.length];
      const t = { ...last.trio, [place]: to.piece };
      const seat = sit(t, w, h, h - foot.current!.offsetTop, place === "neck" ? undefined : last.seat.eye);
      if (!seat) continue;
      const it: Wipe = (wipe.current = { place, to: to.piece, way, id: ++count.current, el: null, edge: way > 0 ? w : 0, runs: [] });
      const lay = () => {
        if (wipe.current !== it || it.ended) return;
        setSheets((s) => [...s.slice(-1), { id: it.id, trio: t, seat, own: place === own.place ? to.piece : own, w, h, by: "thumb" }]);
      };
      if (photosOf(t).every(there)) lay();
      else Promise.all(photosOf(t).map(ready)).then(lay, () => {});
      const worn = all[i];
      const rise = worn && !worn.held ? to.adds - worn.adds : to.adds;
      setBrings({ place, word: oneLine(to.piece.word ?? to.piece.name), more: to.held ? "in your bag" : worn?.held ? `+ ${rupees(to.adds)}` : more(rise), y });
      return true;
    }
    return false;
  };
  /** Takes the edge the rest of the way, or back to where it came from. */
  const leave = (on: boolean) => {
    const it = wipe.current;
    if (!it || it.ended) return;
    it.ended = true;
    if (on) {
      /* A phone that can lets her feel that it is on her now. */
      navigator.vibrate?.(8);
      setTaught(true);
      setSheets((all) => all.map((s) => (s.id === it.id ? { ...s, hers: true } : s)));
      setBrings((b) => b && { ...b, word: "" });
      onChoose(it.place, it.to);
    }
    const to = on === it.way > 0 ? 0 : w;
    const over = () => {
      if (wipe.current !== it) return;
      wipe.current = null;
      setBrings(null);
      /* What was laid over her is hers now, or it is taken away. Where its photo had not come yet, it is put on her like one from the row. */
      if (on && it.el) {
        it.el.style.clipPath = "";
        done(it.id);
      } else setSheets((all) => all.filter((s) => s.id !== it.id));
    };
    if (calm() || !it.el) return over();
    const how: KeyframeAnimationOptions = { duration: Math.max(140, Math.min(340, Math.abs(to - it.edge) * 1.05)), easing: "cubic-bezier(.22,.8,.3,1)", fill: "forwards" };
    const [a, b] = [it.edge, to];
    it.runs = [
      it.el.animate([{ clipPath: cut(it.way, a) }, { clipPath: cut(it.way, b) }], how),
      ...(line.current ? [line.current.animate([{ transform: `translate3d(${a}px,0,0)` }, { transform: `translate3d(${b}px,0,0)` }], how)] : []),
    ];
    it.runs[0].finished.then(() => {
      over();
      it.runs.forEach((r) => r.cancel());
    }, () => {});
  };
  /** Whatever is still on its way is where it goes, at once. */
  const settle = () => {
    const it = wipe.current;
    if (!it) return;
    if (it.ended) it.runs.forEach((r) => r.finish());
    else {
      it.runs.forEach((r) => r.cancel());
      it.ended = true;
      wipe.current = null;
      setBrings(null);
      setSheets((all) => all.filter((s) => s.id !== it.id));
    }
  };
  useEffect(() => () => {
    wipe.current?.runs.forEach((r) => r.cancel());
    wipe.current = null;
  }, []);

  const down = (e: PointerEvent) => {
    swiped.current = false;
    if (e.button || !e.isPrimary || !whole || poster) return;
    settle();
    grip.current = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.clientX, when: e.timeStamp, speed: 0, on: false };
  };
  const moves = (e: PointerEvent) => {
    const g = grip.current;
    if (!g || g.id !== e.pointerId || g.deaf) return;
    const [dx, dy] = [e.clientX - g.x, e.clientY - g.y];
    if (!g.on) {
      if (Math.hypot(dx, dy) < 9) return;
      const r = root.current!.querySelector(".cl-worn__move")!.getBoundingClientRect();
      if (Math.abs(dx) < Math.abs(dy) * 1.1 || !bring(placeAt(last.seat, g.x - r.left, g.y - r.top), dx < 0 ? 1 : -1, g.y - r.top)) return void (g.deaf = true);
      g.on = swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const t = Math.max(1, e.timeStamp - g.when);
    g.speed += ((e.clientX - g.at) / t - g.speed) * Math.min(1, t / 50);
    g.at = e.clientX;
    g.when = e.timeStamp;
    /* The edge starts at the side and has caught up with the thumb after a few steps. */
    const it = wipe.current;
    if (!it || it.ended) return;
    const left = root.current!.getBoundingClientRect().left;
    const x = Math.max(0, Math.min(w, e.clientX - left));
    const from = it.way > 0 ? w : 0;
    const k = swing(Math.min(1, Math.max(0, -dx * it.way) / CATCH));
    put(from + (x - from) * k);
  };
  const up = (e: PointerEvent) => {
    const g = grip.current;
    if (!g || g.id !== e.pointerId) return;
    grip.current = null;
    const it = wipe.current;
    if (!g.on || !it) return;
    const gone = (g.x - g.at) * it.way;
    const fast = e.timeStamp - g.when < 90 ? -g.speed * it.way : 0;
    leave(e.type !== "pointercancel" && fast > -0.25 && (gone > w * 0.26 || (gone > 22 && fast > 0.3)));
  };

  /* Before she has done it herself it is shown to her, once: over the earring the edge comes and goes, and the next one is there for a moment. */
  const looks = PLACES.reduce((n, p) => n * Math.max(1, choices[p]?.length ?? 1), 1);
  const shown = useRef(false);
  const rest = whole && !poster && !taught && !open;
  useEffect(() => {
    if (!rest || shown.current || calm()) return;
    let on = true;
    const place = PLACES.find((p) => p !== own.place && (choices[p]?.length ?? 0) > 1);
    if (!place || place === "neck") return;
    const t = window.setTimeout(() => {
      if (!on || wipe.current || grip.current) return;
      shown.current = true;
      if (!bring(place, 1)) return;
      const it = wipe.current!;
      const [x] = last.seat.at[place];
      const r = 46;
      const from = Math.min(w, x + r);
      it.edge = w;
      /* It needs a moment to be laid over her. */
      const go = window.setTimeout(() => {
        if (wipe.current !== it || !it.el) return settle();
        const ways = [from, x - r, x - r, from];
        const steps = [0, 0.36, 0.68, 1];
        const how: KeyframeAnimationOptions = { duration: 2300, easing: "linear" };
        const eased = steps.map((offset) => ({ offset, easing: "cubic-bezier(.5,0,.2,1)" }));
        it.runs = [
          it.el.animate(eased.map((f, i) => ({ ...f, clipPath: cut(1, ways[i]) })), how),
          ...(line.current ? [line.current.animate(eased.map((f, i) => ({ ...f, transform: `translate3d(${ways[i]}px,0,0)`, opacity: i % 3 ? 1 : 0 })), how)] : []),
        ];
        it.runs[0].finished.then(() => wipe.current === it && settle(), () => {});
      }, 260);
      stop = () => clearTimeout(go);
    }, 900);
    let stop = () => {};
    return () => {
      on = false;
      clearTimeout(t);
      stop();
    };
  }, [rest]); // eslint-disable-line react-hooks/exhaustive-deps
  /* A scroll takes it away. */
  useEffect(() => {
    if (!brings) return;
    const y = window.scrollY;
    const off = () => Math.abs(window.scrollY - y) > 6 && !grip.current && settle();
    window.addEventListener("scroll", off, { passive: true });
    return () => window.removeEventListener("scroll", off);
  }, [brings]); // eslint-disable-line react-hooks/exhaustive-deps

  /* What she may be dressed in next is there before she asks: the nearest first. */
  const near = PLACES.map((p) => {
    const all = choices[p] ?? [];
    const i = Math.max(0, all.findIndex((c) => c.piece === last?.trio[p]));
    return all.map((_, n) => all[(i + (n % 2 ? (n + 1) / 2 : all.length - n / 2)) % all.length].piece);
  });
  const queue = near.length ? Array.from({ length: Math.max(...near.map((a) => a.length)) }, (_, n) => near.map((a) => a[n]).filter(Boolean)).flat() : [];
  const ahead = queue.map((p) => (p.place === "neck" ? p.her.on : partOf(p))).join();
  useEffect(() => {
    if (!whole || poster || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let on = true;
    void (async () => {
      for (const src of ahead.split(",")) {
        if (!on) return;
        if (src && !there(src)) await ready(src).catch(() => {});
      }
    })();
    return () => {
      on = false;
    };
  }, [whole, !poster, ahead]); // eslint-disable-line react-hooks/exhaustive-deps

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
  const it = list.find((c) => c.piece === worn);
  /* The names on the edge of her photo and under it stand before everything. */
  const fronts = poster?.lines.map((l, i) => l.front && <Name_ key={l.text + i} text={l.text} i={i} size={l.size} left={14} top={l.y - poster.edge} />);
  return (
    <div ref={root} className="cl-worn" data-still={whole || undefined} data-open={open ?? undefined} data-names={poster ? (leaves ? "leave" : "on") : undefined}>
      <div
        className="cl-worn__move"
        style={poster && !leaves ? { transform: `translate3d(0,${-poster.up}px,0) scale(${poster.k})` } : undefined}
        onPointerDown={down}
        onPointerMove={moves}
        onPointerUp={up}
        onPointerCancel={up}
        onClick={(e) => {
          if (swiped.current) return void (swiped.current = false);
          if (poster) return end();
          if (!whole) return;
          /* A tap on a piece is a tap on its place. */
          const r = e.currentTarget.getBoundingClientRect();
          const far = (p: Place) => Math.hypot(e.clientX - r.left - last.seat.at[p][0], e.clientY - r.top - last.seat.at[p][1]);
          const place = [...PLACES].sort((a, b) => far(a) - far(b))[0];
          if (far(place) < 84 && many(place)) return setOpen(open !== place ? place : null);
          if (open) return setOpen(null);
          held.current = true;
          show(last.id, last.trio, last.seat);
        }}
        role="img"
        aria-label={`She wears the ${last.trio.ear.name}, the ${last.trio.neck.name} and the ${last.trio.hand.name}`}
      >
        {sheets.map((s) => (
          <SheetView key={s.id} sheet={s} back={back && s === last} poster={poster?.id === s.id ? poster : null} onDone={done} onGone={gone} onThumb={onThumb} />
        ))}
        {PLACES.map(
          (p, i) =>
            many(p) && (
              <svg key={p} className="cl-worn__ring" data-on={(whole && open === p) || undefined} data-hint={rest || undefined} viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" style={{ left: last.seat.at[p][0], top: last.seat.at[p][1], "--i": i } as CSSProperties}>
                <path d={STONE} />
                <path d={STONE} />
              </svg>
            ),
        )}
        {brings && (
          <span ref={line} className="cl-worn__edge" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="32" height="32" style={{ top: brings.y }}>
              <path d={STONE} />
              <path d="M25 24l-8 8 8 8M39 24l8 8-8 8" />
            </svg>
          </span>
        )}
      </div>
      {/* Her photo ends in one clean line, and the page's colour begins. */}
      <div ref={band} className="cl-worn__band" aria-hidden="true" style={poster && !leaves ? { transform: `translate3d(0,${-poster.rise}px,0)` } : undefined}>
        {looks > 1 && !poster && (
          <p className="cl-worn__how" data-on={rest || undefined} data-side={last.seat.at.hand[0] < w / 2 ? "right" : undefined}>
            Swipe on her. {looks} looks.
          </p>
        )}
        {fronts}
      </div>
      {poster && (
        <span className="cl-worn__sign" aria-hidden="true">
          <NairaWordmark still className="cl-mark" />
        </span>
      )}
      <div className="cl-worn__rail" ref={rail} id="cl-worn-rail" role="group" aria-label={open ? `Another one for her ${PLACE[open]}` : undefined} {...(open ? {} : { inert: "" })}>
        {open && open !== own.place && !it?.held && (
          <button type="button" className="cl-worn__off" onClick={() => onOff(open)} aria-label={`Take the ${worn?.name} off`}>
            <span>
              <Cross />
            </span>
            <small>Take off</small>
          </button>
        )}
        {list.map(({ piece: p, adds, held }) => {
          const rise = it && !it.held ? adds - it.adds : adds;
          const said = p === worn ? (held ? "in your bag" : rupees(parts.get(p.handle) ?? adds)) : held ? "in your bag" : open === own.place && !rise ? "" : it?.held ? `+ ${rupees(adds)}` : more(rise);
          return (
            <button key={p.handle} type="button" aria-pressed={p === worn} style={fieldOf(p)} onClick={() => p !== worn && onChoose(open!, p)} aria-label={[p.name, said].filter(Boolean).join(", ")}>
              <span>
                <Pic src={p.whole.src} />
              </span>
              <small>
                <b>{oneLine(p.word ?? p.name)}</b>
                {said === "in your bag" ? "in bag" : said}
              </small>
            </button>
          );
        })}
      </div>
      <div ref={foot} className="cl-worn__foot">
        {worn && (
          <p key={worn.handle}>
            {worn.name}
            {sizeOf(worn) && <small>{sizeOf(worn)}</small>}
          </p>
        )}
        <div>
          {PLACES.map((place) => {
            const p = last.trio[place];
            const held = choices[place]?.find((c) => c.piece === p)?.held;
            const next = brings?.place === place && brings.word ? brings : null;
            return (
              <button key={place} type="button" data-next={next ? "" : undefined} disabled={!many(place)} aria-expanded={many(place) ? open === place : undefined} aria-controls={many(place) ? "cl-worn-rail" : undefined} onClick={() => setOpen(open === place ? null : place)}>
                <span>
                  <span className="cl-sr">
                    {PLACE[place]}: {p.name},{" "}
                  </span>
                  <b aria-hidden="true">{next?.word ?? oneLine(p.word ?? p.name)}</b>
                  {many(place) && <Up on={open === place} />}
                </span>
                {next ? <small aria-hidden="true">{next.more}</small> : <small>{held ? "in your bag" : <Roll value={parts.get(p.handle) ?? p.price} />}</small>}
                {many(place) && <span className="cl-sr">. Change it{place === own.place || held ? "" : " or take it off"}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default memo(Worn);
