import { forwardRef, memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Cut, linesOf, partOf, Tick } from "./bits";
import { dress, seated, type Seat, type Sitting } from "./dress";
import { nextRate, percent, rupees, sumOf } from "./sums";
import { PLACES, type Line, type Piece, type Place } from "./types";

export type Trio = Record<Place, Piece>;
export type Pools = Partial<Record<Place, Piece[]>>;
/** What she has chosen for a place, and whether she wants it. */
export type Look = Record<Place, { handle?: string; off?: boolean }>;

/** Whether there is a picture of her with it that goes together with the others. */
export const wearable = ({ her }: Piece) => !!(her.lobe || her.bust || her.arm);
/** Whether it is a set, a necklace that comes with its own earrings: they are what she wears at her ear then. */
export const kitOf = ({ place, her }: Piece) => place === "neck" && !!her.lobe;
/* A small stud, for looking whether a necklace and an arm go into one picture. */
const STUD = { src: "", w: 1.6, ar: 1, at: [0.5, 0.5] as [number, number], side: 1, low: 1.2, high: 1.1 };
/** Whether two pieces can be seen on her together: a cuff needs the whole of her ear, a wide bangle a place beside the necklace. */
export const suits = (a: Piece, b: Piece) => {
  const [ear, neck, hand] = PLACES.map((p) => [a, b].find((x) => x.place === p));
  const bust = neck?.her.bust;
  if (ear?.her.lobe && bust) return ear.her.lobe.high * (bust.face ?? 1) + 0.15 <= bust.lobe[1];
  if (ear?.her.lobe && hand) return ear === a || ear.her.lobe.high < 1.2;
  /* One of her hands is at the necklace already: a hand with a ring would come from the same side. */
  if (bust?.hand && hand?.her.arm?.short) return false;
  return !bust || !hand?.her.arm || !!dress(bust, bust.ar ?? neck!.her.ar, STUD, hand.her.arm, 360, 432);
};
/* Her photo with the necklace, or the necklace over it; the earring; the arm. */
const photosOf = ({ ear, neck, hand }: Trio) => {
  const { src = neck.her.on, over } = neck.her.bust!;
  return [src, over?.src, ear.her.lobe!.src, hand.her.arm!.src];
};
/* The same place on her for a part of her photo. */
const part = (seat: Seat, [x, y, w, h]: number[]): Seat => ({ ...seat, x: seat.x + x * seat.w, y: seat.y + y * seat.h, w: w * seat.w, h: h * seat.h });

/** One picture laid on her: a file of its own, or a part of a sheet. */
const Laid = ({ src, seat, hand }: { src: string; seat: Seat; /** Her arm lies before her: it throws a shadow. */ hand?: boolean }) => {
  const { file, cut } = partOf(src);
  if (!cut) return <img src={file} alt="" draggable={false} data-hand={hand || undefined} style={seated(seat)} />;
  const [x, y, w, h] = cut;
  return (
    <span data-hand={hand || undefined} style={seated(seat)}>
      <img src={file} alt="" draggable={false} style={{ width: `${100 / w}%`, height: `${100 / h}%`, left: `${(-100 * x) / w}%`, top: `${(-100 * y) / h}%` }} />
    </span>
  );
};

const coming = new Map<string, Promise<void>>();
const ready = (whole?: string) => {
  if (!whole) return;
  const src = partOf(whole).file!;
  if (!coming.has(src)) {
    const photo = new Image();
    photo.src = src;
    coming.set(
      src,
      photo.decode().catch(() => {
        coming.delete(src);
        throw new Error(src);
      }),
    );
  }
  return coming.get(src)!;
};

type Look3 = { key: string; trio: Trio; w: number; seat: Sitting };
/*
  Her in all three at once: her photo with the necklace, the earring and the
  hand laid over it at the size they have to one another. When one of them is
  changed the camera stays where it is and only that one changes.
*/
const OnHer = memo(({ trio }: { trio: Trio }) => {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [laid, setLaid] = useState<Look3[]>([]);
  const top = useRef<Look3>();
  top.current = laid[laid.length - 1];
  useLayoutEffect(() => {
    const el = box.current!;
    const lay = () => setSize((was) => (was.w === el.clientWidth && was.h === el.clientHeight ? was : { w: el.clientWidth, h: el.clientHeight }));
    lay();
    const ro = new ResizeObserver(lay);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "120% 0px" });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);
  const { ear, neck, hand } = trio;
  const key = PLACES.map((p) => trio[p].handle).join();
  useEffect(() => {
    if (!near || !size.w) return;
    let on = true;
    let again = 0;
    const was = top.current;
    const sit = (eye?: Sitting["eye"]) => dress(neck.her.bust!, neck.her.bust!.ar ?? neck.her.ar, ear.her.lobe!, hand.her.arm!, size.w, size.h, eye);
    const seat = (was?.w === size.w && was.trio.neck === neck && sit(was.seat.eye)) || sit();
    if (!seat) return;
    const show = () =>
      Promise.all(photosOf(trio).map(ready)).then(
        () => on && setLaid((now) => [...now.slice(-1).filter((l) => l.w === size.w && l.key !== key), { key, trio, w: size.w, seat }]),
        () => on && (again = window.setTimeout(show, 2500)),
      );
    void show();
    return () => {
      on = false;
      clearTimeout(again);
    };
  }, [near, key, size]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={box} className="ca-three" role="img" aria-label={`She wears ${ear === neck ? "" : `the ${ear.name}, `}the ${neck.name} and the ${hand.name}`}>
      {laid.map(({ key: k, trio: t, seat }, i) => {
        const [from, to] = seat.sides ?? [0, 0];
        return (
          <div key={k} data-over={i > 0 || undefined} onAnimationEnd={(e) => e.target === e.currentTarget && i > 0 && setLaid((now) => now.slice(-1))}>
            {photosOf(t).map((src, n) => src && <Laid key={n} src={src} hand={n === 3} seat={[seat.her, part(seat.her, t.neck.her.bust!.over?.at ?? [0, 0, 1, 1]), seat.ear, seat.hand][n]} />)}
            {/* Her photo is a little narrower than the page: its sides go over into the white. */}
            {seat.sides && <i style={{ background: `linear-gradient(90deg, #fff ${Math.max(0, from)}px, #fff0 ${Math.max(0, from) + 26}px, #fff0 ${to - 26}px, #fff ${to}px)` }} />}
          </div>
        );
      })}
    </div>
  );
});
OnHer.displayName = "OnHer";

/** The three beside one another on white, where there is no cut-out of her with one of them. */
const Beside = ({ trio }: { trio: Trio }) => (
  <ul className="ca-beside" aria-label={`The ${PLACES.map((p) => trio[p].name).join(", the ")}`}>
    {PLACES.map((p) => (
      <li key={p}>
        <Cut key={trio[p].handle} piece={trio[p]} small loading="lazy" />
      </li>
    ))}
  </ul>
);

const ROW: Record<Place, string> = { ear: "Earrings to wear with it", neck: "Necklaces to wear with it", hand: "Bracelets and rings to wear with it" };
const WORD = (p: Piece) => (p.place === "ear" ? "earrings" : p.place === "neck" ? "necklace" : p.check || /bracelet|bangle|cuff/i.test(p.name) ? "bracelet" : "ring");
const COUNT = ["", "", "both", "all three", "all four", "all five", "all six", "all seven", "all eight", "all nine"];
export const allOf = (n: number) => COUNT[n] || `all ${n}`;

/*
  Try it on. Her photograph in all three, under it the pieces to choose from
  for the two places that are still free, one place at a time, then the three
  she has on, each at
  its own price, one line for what the offer takes off, one total, one button.
*/
const Wear = forwardRef<HTMLButtonElement, {
  piece: Piece;
  trio: Trio;
  pools: Pools;
  look: Look;
  /** What is in her bag already. It counts for the offer. */
  bag: Line[];
  /** What has to be chosen of the piece of this page before it can go in: a ring's size. */
  lack?: string | null;
  onLook: (place: Place, to: { handle?: string; off?: boolean }) => void;
  onAdd: (pieces: Piece[]) => void;
  onBag: () => void;
}>(({ piece, trio, pools, look, bag, lack, onLook, onAdd, onBag }, button) => {
  const held = new Set(bag.map((l) => l.piece.handle));
  const own = piece.place;
  /* A set takes two of the places by itself. */
  const places = PLACES.filter((p) => p === own || trio[p] !== trio[own]);
  /* She sees it on her all the same; but it is sold out, or ordered ahead and paid on its own. */
  const apart = piece.out ? "Sold out" : piece.pre ? "Pre-order" : null;
  /* The set begins with two: this one and the less dear of the others. The third is hers to add. */
  const extra = places.length > 2 ? places.filter((p) => p !== own).sort((a, b) => (pools[b]?.[0]?.price ?? 0) - (pools[a]?.[0]?.price ?? 0))[0] : null;
  const isOff = (p: Place) => (p === own && !!apart) || (look[p].off ?? (p === extra && !bag.length && !apart));
  const picks = places.map((p) => trio[p]).filter((p) => !held.has(p.handle) && !isOff(p.place));
  const inBag = bag.map((l) => ({ ...l.piece, quantity: l.quantity }));
  const before = sumOf(inBag);
  const after = sumOf([...inBag, ...picks]);
  const next = nextRate(after.pieces);
  const total = (s: typeof after) => s.total + s.off;
  /* The one she has not ticked, and how much more it would be with it. */
  const left = places.filter((p) => !held.has(trio[p].handle) && isOff(p) && !(p === own && apart));
  const with3 = left.length === 1 && picks.length ? sumOf([...inBag, ...picks, trio[left[0]]]) : null;
  /* With nothing left to add, the figures are those of her bag; else what these bring to it. */
  const done = !picks.length && before.pieces > 0;
  const first = picks.includes(trio[piece.place]) && lack;
  const on = PLACES.every((p) => wearable(trio[p]));
  /* The others for a place are fetched once she has looked at this one. */
  const rows = places.filter((p) => p !== own && pools[p]?.length);
  const [at, setAt] = useState<Place | null>(null);
  const place = rows.find((p) => p === at) ?? rows.find((p) => p !== extra) ?? rows[0];
  return (
    <section className="ca-wear" aria-label="Try it on">
      <h2 className="ca-h">Try it on</h2>
      {on ? <OnHer trio={trio} /> : <Beside trio={trio} />}
      <div className="ca-change">
        {rows.map((p) => (
          <button key={p} type="button" aria-pressed={p === place} onClick={() => setAt(p)}>
            Change the {p === "hand" && pools.hand!.some((q) => WORD(q) !== WORD(pools.hand![0])) ? "bracelet or ring" : WORD(trio[p])}
          </button>
        ))}
      </div>
      {place && (
        <div key={place} className="ca-row" role="radiogroup" aria-label={ROW[place]}>
          {pools[place]!.map((p) => (
            <button
              key={p.handle}
              type="button"
              role="radio"
              aria-checked={p === trio[place]}
              aria-label={`${p.name}, ${rupees(p.price)}`}
              onClick={(e) => {
                navigator.vibrate?.(5);
                e.currentTarget.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
                onLook(place, { ...look[place], handle: p.handle });
              }}
            >
              <Cut piece={p} small loading="lazy" />
            </button>
          ))}
        </div>
      )}
      <ul className="ca-lines">
        {[own, ...places.filter((p) => p !== own)].map((place) => {
          const p = trio[place];
          const { name, under } = linesOf(p);
          const here = held.has(p.handle);
          const on = here || !isOff(place);
          const not = !here && place === own ? apart : null;
          return (
            <li key={place} data-off={!on || undefined} data-apart={!!not || undefined}>
              <button type="button" role="checkbox" aria-checked={on} disabled={here || !!not} onClick={() => onLook(place, { ...look[place], off: on })}>
                <Tick on={on} />
                <Cut piece={p} small loading="lazy" />
                <span>
                  <b>{name}</b>
                  <small>{not === "Pre-order" ? "Ordered on its own, above" : under}</small>
                </span>
                <span className="ca-price">{here ? "In your bag" : not ?? rupees(p.price)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="ca-sum" aria-live="polite">
        {after.rate > 0 ? (
          <p>
            <span>
              Extra {percent(after.rate)} off {allOf(after.pieces)}
              {before.pieces > 0 && !done && ", with your bag"}
            </span>
            <span>−{rupees(done ? after.off : after.off - before.off)}</span>
          </p>
        ) : (
          <p>
            <span>{next && after.pieces > 0 ? `One more, extra ${percent(next)} off ${allOf(after.pieces + 1)}` : "Choose the ones you like"}</span>
          </p>
        )}
        {after.rate > 0 && next && !done && !with3 && (
          <p className="ca-sum__next">
            <span>
              One more: extra {percent(next)} off {allOf(after.pieces + 1)}
            </span>
          </p>
        )}
        {after.pieces > 0 && (
          <p className="ca-sum__total">
            <span>
              {done ? "Your bag" : before.pieces ? "Adds to your bag" : picks.length > 1 ? "Together" : "Total"}
              {after.chain && (done || !before.pieces) && <small> with a free chain</small>}
            </span>
            <span>
              {after.off > before.off && <s>{rupees(total(after) - total(before))}</s>} {rupees(done ? after.total : after.total - before.total)}
            </span>
          </p>
        )}
        {with3 && (
          <p className="ca-sum__two">
            <button type="button" className="ca-link" onClick={() => onLook(left[0], { ...look[left[0]], off: false })}>
              The {WORD(trio[left[0]])} too, {rupees(with3.total - after.total)} more{with3.rate > after.rate && `: extra ${percent(with3.rate)} off ${allOf(with3.pieces)}`}
            </button>
          </p>
        )}
      </div>
      <button ref={button} type="button" className="ca-buy" disabled={!picks.length && !bag.length} onClick={() => (picks.length ? onAdd(picks) : onBag())}>
        {first ? (first === "Choose your size" ? "Choose your ring size first" : first) : picks.length > 1 ? `Add ${allOf(picks.length)} to bag` : picks.length ? "Add to bag" : bag.length ? "View your bag" : "Add to bag"}
      </button>
    </section>
  );
});
Wear.displayName = "Wear";

export default Wear;
