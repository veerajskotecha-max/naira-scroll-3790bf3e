import { forwardRef, memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Cut, linesOf, Tick } from "./bits";
import { dress, seated, type Sitting } from "./dress";
import { nextRate, percent, rupees, sumOf } from "./sums";
import { PLACES, type Line, type Piece, type Place } from "./types";

export type Trio = Record<Place, Piece>;
export type Pools = Partial<Record<Place, Piece[]>>;
/** What she has chosen for a place, and whether she wants it. */
export type Look = Record<Place, { handle?: string; off?: boolean }>;

/** Whether there is a picture of her with it that goes together with the others. */
export const wearable = ({ her }: Piece) => !!(her.lobe || her.bust || her.arm);
const photosOf = ({ ear, neck, hand }: Trio) => [neck.her.on, ear.her.lobe!.src, hand.her.arm!.src];

const coming = new Map<string, Promise<void>>();
const ready = (src: string) => {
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

type Laid = { key: string; trio: Trio; w: number; seat: Sitting };
/*
  Her in all three at once: her photo with the necklace, the earring and the
  hand laid over it at the size they have to one another. When one of them is
  changed the camera stays where it is and only that one changes.
*/
const OnHer = memo(({ trio }: { trio: Trio }) => {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [laid, setLaid] = useState<Laid[]>([]);
  const top = useRef<Laid>();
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
    const sit = (eye?: Sitting["eye"]) => dress(neck.her.bust!, neck.her.ar, ear.her.lobe!, hand.her.arm!, size.w, size.h, eye);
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
    <div ref={box} className="ca-three" role="img" aria-label={`She wears the ${ear.name}, the ${neck.name} and the ${hand.name}`}>
      {laid.map(({ key: k, trio: t, seat }, i) => {
        const [from, to] = seat.sides ?? [0, 0];
        return (
          <div key={k} data-over={i > 0 || undefined} onAnimationEnd={(e) => e.target === e.currentTarget && i > 0 && setLaid((now) => now.slice(-1))}>
            {photosOf(t).map((src, n) => (
              <img key={n} src={src} alt="" draggable={false} style={seated([seat.her, seat.ear, seat.hand][n])} />
            ))}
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
const COUNT = ["", "", "both", "all three", "all four", "all five", "all six", "all seven", "all eight", "all nine"];
export const allOf = (n: number) => COUNT[n] || `all ${n}`;

/*
  Wear it with. Her photograph in all three, under it the pieces to choose from
  for the two places that are still free, then the three she has on, each at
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
  const picks = PLACES.map((p) => trio[p]).filter((p) => !held.has(p.handle) && !look[p.place].off);
  const inBag = bag.map((l) => ({ ...l.piece, quantity: l.quantity }));
  const before = sumOf(inBag);
  const after = sumOf([...inBag, ...picks]);
  const next = nextRate(after.pieces);
  /* With nothing left to add, the figures are those of her bag; else what these bring to it. */
  const done = !picks.length && before.pieces > 0;
  const first = picks.includes(trio[piece.place]) && lack;
  const own = piece.place;
  const on = PLACES.every((p) => wearable(trio[p]));
  /* The others for a place are fetched once she has looked at this one. */
  const rows = PLACES.filter((p) => p !== own && pools[p]?.length);
  return (
    <section className="ca-wear" aria-label="Wear it with">
      <h2 className="ca-h">Wear it with</h2>
      {on ? <OnHer trio={trio} /> : <Beside trio={trio} />}
      <p className="ca-small">Tap a piece to {on ? "see it on her" : "change it"}</p>
      {rows.map((place) => (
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
                onLook(place, { handle: p.handle });
              }}
            >
              <Cut piece={p} small loading="lazy" />
            </button>
          ))}
        </div>
      ))}
      <ul className="ca-lines">
        {[own, ...PLACES.filter((p) => p !== own)].map((place) => {
          const p = trio[place];
          const { name, under } = linesOf(p);
          const here = held.has(p.handle);
          const on = here || !look[place].off;
          return (
            <li key={place} data-off={!on || undefined}>
              <button type="button" role="checkbox" aria-checked={on} disabled={here} onClick={() => onLook(place, { ...look[place], off: on })}>
                <Tick on={on} />
                <span>
                  <b>{name}</b>
                  <small>{under}</small>
                </span>
                <span className="ca-price">{here ? "In your bag" : rupees(p.price)}</span>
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
        {after.pieces > 0 && (
          <p className="ca-sum__total">
            <span>
              {done ? "Your bag" : before.pieces ? "Adds to your bag" : picks.length > 1 ? "Together" : "Total"}
              {after.chain && (done || !before.pieces) && <small> with a free chain</small>}
            </span>
            <span>{rupees(done ? after.total : after.total - before.total)}</span>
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
