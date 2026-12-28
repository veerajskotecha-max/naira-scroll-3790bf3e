import { forwardRef, memo, useCallback, useEffect, useRef, useState } from "react";
import { Cut, fetchInTurn, linesOf, partOf, Tick } from "./bits";
import { calm, saving } from "./film";
import { nextRate, percent, rupees, sumOf } from "./sums";
import { PLACES, type Lay, type Line, type Piece, type Place } from "./types";

export type Trio = Record<Place, Piece>;
export type Pools = Partial<Record<Place, Piece[]>>;
/** What she has chosen for a place, and whether she wants it. */
export type Look = Record<Place, { handle?: string; off?: boolean }>;

/** Whether it has been cut out to lie on her. */
export const wearable = ({ her }: Piece) => !!her.lay;
/** Whether it is a set, a necklace that comes with its own earrings: they are what she wears at her ear then. */
export const kitOf = ({ place, her }: Piece) => place === "neck" && !!her.ear;

/** The one photograph of her in which everything is tried on, and her hand, a picture of its own: it lies before the necklace. */
export type Model = { photo: Lay; hand: Lay };
/* How much of the photograph is seen at most, in centimetres of her; it goes on below that, for the longest necklaces. */
const WIDE = 28;
const TALL = 1.2;
/** Where the camera stands: from the left, from the top and how wide it sees, in centimetres of her. */
type Eye = [x: number, y: number, w: number];
const isRing = (p: Piece) => WORD(p) === "ring";
/* The same place for every earring, bracelet and ring, so one can be held against the other; a necklace whole, however long it is, and a set together with its earrings. */
const eyeAt = (place: Place | null, { neck, hand }: Trio, foot: number): Eye => {
  if (!place) return [0, 0, WIDE];
  if (place === "ear") return [12.35, 0, 10.6];
  if (place === "hand") return isRing(hand) ? [16.4, 11.6, 11.6] : [9.85, 12.05, 17.95];
  const [, top, , tall] = neck.her.lay!.at;
  const low = top + tall;
  const [from, high] = kitOf(neck) ? [0.3, low + 0.6] : [(14 + low) / 2, Math.max(16.1, (low - 13.2) / 0.86)];
  const y = kitOf(neck) ? from : Math.min(foot - high, from - high / 2);
  return [12.95 - high / TALL / 2, y, high / TALL];
};
/* Where on her a piece is, for a thumb on the photograph. */
const SPOT = (place: Place, { hand }: Trio) => (place === "ear" ? [18, 5.5] : place === "neck" ? [11.5, 20] : isRing(hand) ? [23.4, 19] : [15, 29]);

/** One picture laid on her: a file of its own, or a part of a sheet. */
const Laid = ({ lay: { src, at: [x, y, w, h], flip, turn }, foot, state }: { lay: Lay; foot: number; state?: "comes" | "goes" }) => {
  const { file, cut = [0, 0, 1, 1] } = partOf(src);
  const [cx, cy, cw, ch] = cut;
  return (
    <span data-state={state} style={{ left: `${(100 * x) / WIDE}%`, top: `${(100 * y) / foot}%`, width: `${(100 * w) / WIDE}%`, height: `${(100 * h) / foot}%`, transform: [turn && `rotate(${turn}deg)`, flip && "scaleX(-1)"].filter(Boolean).join(" ") || undefined }}>
      <img src={file} alt="" draggable={false} style={{ width: `${100 / cw}%`, height: `${100 / ch}%`, left: `${(-100 * cx) / cw}%`, top: `${(-100 * cy) / ch}%` }} />
    </span>
  );
};

const coming = new Map<string, Promise<void>>();
const ready = (whole: string) => {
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
/* Fetches them, over and over where there is no connection, and says when they are there. */
const whenReady = (sources: string[], then: () => void) => {
  let on = true;
  let again = 0;
  const fetch = () =>
    void Promise.all(sources.map(ready)).then(
      () => on && then(),
      () => on && (again = window.setTimeout(fetch, 2500)),
    );
  fetch();
  return () => {
    on = false;
    clearTimeout(again);
  };
};

/** What she wears in one place. The next one is fetched first; then it comes as the one before goes. */
const Put = ({ lay, foot }: { lay: Lay; foot: number }) => {
  const [laid, setLaid] = useState([lay]);
  useEffect(() => whenReady([lay.src], () => setLaid((now) => (now[now.length - 1] === lay ? now : [now[now.length - 1], lay]))), [lay]);
  useEffect(() => {
    if (laid.length < 2) return;
    const t = window.setTimeout(() => setLaid((now) => now.slice(-1)), 320);
    return () => clearTimeout(t);
  }, [laid]);
  return (
    <>
      {laid.map((l, i) => (
        <Laid key={l.src} lay={l} foot={foot} state={laid.length < 2 ? undefined : i ? "comes" : "goes"} />
      ))}
    </>
  );
};

/*
  She wears all three: one photograph of her, on which each piece lies at its
  true size. The camera goes to a piece and back; when one is changed, only
  that one changes.
*/
const OnHer = memo(({ model, trio, eye, onEye, onSeen }: { model: Model; trio: Trio; /** The piece the camera is at. */ eye: Place | null; onEye: (place: Place | null) => void; /** She has it before her. */ onSeen: () => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const middle = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [there, setThere] = useState(false);
  const { ear, neck, hand } = trio;
  const foot = model.photo.at[3];
  const drop = ear === neck ? ear.her.ear! : ear.her.lay!;
  useEffect(() => {
    const io = new IntersectionObserver((all) => all.some((e) => e.isIntersecting) && (setNear(true), io.disconnect()), { rootMargin: "120% 0px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => (near && !there ? whenReady([model.photo, model.hand, neck.her.lay!, hand.her.lay!, drop].map((l) => l.src), () => setThere(true)) : undefined), [near, there, model, neck, hand, drop]);
  /* The piece of this page from close by first; then the camera goes back to all three and stays there. */
  useEffect(() => {
    if (!there) return;
    let t = 0;
    const io = new IntersectionObserver((all) => {
      clearTimeout(t);
      /* A busy phone tells of several at once; the last one holds. */
      if (all[all.length - 1].isIntersecting) t = window.setTimeout(onSeen, 1400);
    });
    io.observe(middle.current!);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, [there, onSeen]);
  const [x, y, w] = eyeAt(eye, trio, foot);
  return (
    <div
      ref={box}
      className="ca-three"
      data-land
      data-near={!!eye || undefined}
      onClick={(e) => {
        if (eye) return onEye(null);
        const r = e.currentTarget.getBoundingClientRect();
        const far = (p: Place) => Math.hypot(SPOT(p, trio)[0] - ((e.clientX - r.left) / r.width) * WIDE, SPOT(p, trio)[1] - ((e.clientY - r.top) / r.width) * WIDE);
        onEye([...PLACES].sort((a, b) => far(a) - far(b))[0]);
      }}
    >
      {there && (
        <div className="ca-three__her" role="img" aria-label={`She wears ${ear === neck ? "" : `the ${ear.name}, `}the ${neck.name} and the ${hand.name}`} style={{ aspectRatio: `${WIDE} / ${foot}`, transform: `scale(${(WIDE / w).toFixed(4)}) translate(${((-100 * x) / WIDE).toFixed(3)}%, ${((-100 * y) / foot).toFixed(3)}%)` }}>
          <Laid lay={model.photo} foot={foot} />
          <Put lay={neck.her.lay!} foot={foot} />
          {/* Close to the necklace nothing is before it. */}
          <div data-away={eye === "neck" || undefined}>
            <Laid lay={model.hand} foot={foot} />
            <Put lay={hand.her.lay!} foot={foot} />
          </div>
          <Put lay={drop} foot={foot} />
        </div>
      )}
      <i ref={middle} />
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
const NUMBER = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
export const allOf = (n: number) => COUNT[n] || `all ${n}`;

/*
  Try it on. Her photograph in all three, under it the pieces to choose from
  for the two places that are still free, one place at a time, then the three
  she has on, each at its own price, one line for what the offer takes off, one
  total, one button.
*/
const Wear = forwardRef<HTMLButtonElement, {
  piece: Piece;
  model: Model;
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
}>(({ piece, model, trio, pools, look, bag, lack, onLook, onAdd, onBag }, button) => {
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
  /* Where the camera is. It begins at the piece of this page and goes back by itself, once, until all she can change is in sight; unless she has sent it somewhere first. */
  const [eye, setEye] = useState<Place | null>(() => (calm() ? null : own));
  const sent = useRef(false);
  const last = useRef<Place>(own);
  const send = useCallback((to: Place | null) => {
    sent.current = true;
    if (to) last.current = to;
    setEye(to);
  }, []);
  const [seen, setSeen] = useState(false);
  const onSeen = useCallback(() => {
    setSeen(true);
    if (!sent.current) send(null);
  }, [send]);
  /* The others of the row are fetched while she looks, so a tap finds them ready. */
  useEffect(() => {
    if (!seen || !place || saving()) return;
    let on = true;
    void fetchInTurn([...new Set(pools[place]!.map((p) => partOf(p.her.lay?.src).file))], () => on);
    return () => void (on = false);
  }, [seen, place, pools]);
  return (
    <section className="ca-wear" aria-label="Try it on">
      <h2 className="ca-h">Try it on</h2>
      {on ? (
        <div className="ca-try">
          <OnHer model={model} trio={trio} eye={eye} onEye={send} onSeen={onSeen} />
          <button type="button" onClick={() => send(eye ? null : last.current)}>
            {eye ? "See the whole look" : "See it closer"}
          </button>
        </div>
      ) : (
        <Beside trio={trio} />
      )}
      <div className="ca-change">
        {rows.map((p) => (
          <button key={p} type="button" aria-pressed={p === place} onClick={() => (setAt(p), send(p))}>
            Change <span>the </span>{p === "hand" && pools.hand!.some((q) => WORD(q) !== WORD(pools.hand![0])) ? "bracelet or ring" : WORD(trio[p])}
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
                send(place);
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
              {before.pieces > 0 && !done && `, counting the ${before.pieces > 1 ? `${NUMBER[before.pieces] ?? before.pieces} pieces` : "piece"} in your bag`}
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
              One more piece from the shop: extra {percent(next)} off {allOf(after.pieces + 1)}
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
              Add the {WORD(trio[left[0]])} she wears, {rupees(with3.total - after.total)} more{with3.rate > after.rate && `: extra ${percent(with3.rate)} off ${allOf(with3.pieces)}`}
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
