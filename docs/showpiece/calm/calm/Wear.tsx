import { forwardRef, memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { canBe, chosenOf, Cut, fetchInTurn, heldOf, linesOf, lower, partOf, Tick } from "./bits";
import Choose from "./Choose";
import { calm, saving } from "./film";
import { openSize, type Mate, type Mates, type Tie } from "./goes";
import { nextRate, percent, rupees, sumOf } from "./sums";
import { noteOf } from "./Tile";
import { PLACES, type Lay, type Line, type Piece, type Place } from "./types";

/** Whether it has been cut out to lie on her. */
export const wearable = ({ her }: Piece) => !!her.lay;
/** Whether it is a set, a necklace that comes with its own earrings: they are what she wears at her ear then. */
const kitOf = (piece?: Piece) => !!piece?.her.ear;

/** The one photograph of her in which everything is tried on, and her hand, a picture of its own: it lies before the necklace. */
export type Model = { photo: Lay; hand: Lay };
/** What she has on. */
type On = Partial<Record<Place, Piece>>;
/* How much of the photograph is seen at most, in centimetres of her; it goes on below that, for the longest necklaces. */
const WIDE = 28;
const TALL = 1.2;
/** Where the camera stands: from the left, from the top and how wide it sees, in centimetres of her. */
type Eye = [x: number, y: number, w: number];
/* The same place for every earring, bracelet and ring, so one can be held against the other; a necklace whole, however long it is, and a set together with its earrings. */
const eyeAt = (place: Place | null, { neck }: On, foot: number): Eye => {
  if (place === "ear") return [12.35, 0, 10.6];
  if (place === "ring") return [16.4, 11.6, 11.6];
  if (place === "hand") return [9.85, 12.05, 17.95];
  if (!place || !neck) return [0, 0, WIDE];
  const [, top, , tall] = neck.her.lay!.at;
  const low = top + tall;
  const [from, high] = kitOf(neck) ? [0.3, low + 0.6] : [(14 + low) / 2, Math.max(16.1, (low - 13.2) / 0.86)];
  const y = kitOf(neck) ? from : Math.min(foot - high, from - high / 2);
  return [12.95 - high / TALL / 2, y, high / TALL];
};
/* Where on her a piece is, for a thumb on the photograph. */
const SPOT: Record<Place, [x: number, y: number]> = { ear: [18, 5.5], neck: [11.5, 20], hand: [15, 29], ring: [23.4, 19] };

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

/** What she wears in one place, if anything. The next one is fetched first; then it comes as the one before goes. */
const Put = ({ lay = null, foot }: { lay?: Lay | null; foot: number }) => {
  const [laid, setLaid] = useState([lay]);
  useEffect(() => whenReady(lay ? [lay.src] : [], () => setLaid((now) => (now[now.length - 1] === lay ? now : [now[now.length - 1], lay]))), [lay]);
  useEffect(() => {
    if (laid.length < 2) return;
    const t = window.setTimeout(() => setLaid((now) => now.slice(-1)), 320);
    return () => clearTimeout(t);
  }, [laid]);
  return <>{laid.map((l, i) => l && <Laid key={l.src} lay={l} foot={foot} state={laid.length < 2 ? undefined : i ? "comes" : "goes"} />)}</>;
};

/*
  She wears them all: one photograph of her, on which each piece lies at its
  true size. The camera goes to a piece and back; when one is changed, only
  that one changes.
*/
const OnHer = memo(({ model, on, eye, onEye, onSeen }: { model: Model; on: On; /** The piece the camera is at. */ eye: Place | null; onEye: (place: Place | null) => void; /** She has it before her. */ onSeen: () => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const middle = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [there, setThere] = useState(false);
  const { ear, neck, hand, ring } = on;
  const foot = model.photo.at[3];
  const drop = ear?.her.lay ?? neck?.her.ear;
  useEffect(() => {
    const io = new IntersectionObserver((all) => all.some((e) => e.isIntersecting) && (setNear(true), io.disconnect()), { rootMargin: "120% 0px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => (near && !there ? whenReady([model.photo, model.hand, neck?.her.lay, hand?.her.lay, ring?.her.lay, drop].flatMap((l) => l?.src ?? []), () => setThere(true)) : undefined), [near, there, model, neck, hand, ring, drop]);
  /* The piece of this page from close by first; then the camera goes back to all of them and stays there. */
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
  const [x, y, w] = eyeAt(eye, on, foot);
  const names = PLACES.flatMap((p) => (on[p] ? `the ${on[p]!.name}` : []));
  return (
    <div
      ref={box}
      className="ca-three"
      data-land
      data-near={!!eye || undefined}
      onClick={(e) => {
        if (eye) return onEye(null);
        const r = e.currentTarget.getBoundingClientRect();
        const far = (p: Place) => Math.hypot(SPOT[p][0] - ((e.clientX - r.left) / r.width) * WIDE, SPOT[p][1] - ((e.clientY - r.top) / r.width) * WIDE);
        onEye(PLACES.filter((p) => on[p]).sort((a, b) => far(a) - far(b))[0]);
      }}
    >
      {there && (
        <div className="ca-three__her" role="img" aria-label={`She wears ${names.join(", ").replace(/, (?=[^,]*$)/, " and ")}`} style={{ aspectRatio: `${WIDE} / ${foot}`, transform: `scale(${(WIDE / w).toFixed(4)}) translate(${((-100 * x) / WIDE).toFixed(3)}%, ${((-100 * y) / foot).toFixed(3)}%)` }}>
          <Laid lay={model.photo} foot={foot} />
          <Put lay={neck?.her.lay} foot={foot} />
          {/* Close to the necklace nothing is before it. */}
          <div data-away={eye === "neck" || undefined}>
            <Laid lay={model.hand} foot={foot} />
            <Put lay={hand?.her.lay} foot={foot} />
            <Put lay={ring?.her.lay} foot={foot} />
          </div>
          <Put lay={drop} foot={foot} />
        </div>
      )}
      <i ref={middle} />
    </div>
  );
});
OnHer.displayName = "OnHer";

const WORD: Record<Place, string> = { ear: "earrings", neck: "necklace", hand: "bracelet", ring: "ring" };
const ROWS: Record<Place, string> = { ear: "Earrings", neck: "Necklaces", hand: "Bracelets", ring: "Rings" };
const TIES: Record<Tie, string> = { 2: "Same design", 1: "Matches it", 0: "Goes with it" };
const COUNT = ["", "", "both", "all three", "all four", "all five", "all six", "all seven", "all eight", "all nine"];
const NUMBER = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
export const allOf = (n: number) => COUNT[n] || `all ${n}`;

/** What stands under a tab: pieces side by side, and over the first of each group what they have to do with this one. */
type Group = { say: string; of: Mate[] };
type Tab = "match" | Place | "like";
/** What she has done to a place: put on another piece, or taken it off (null); wants to have it or not; and a ring's size. */
type Did = { key?: string | null; want?: boolean; size?: string; /** The sizes are shown. */ open?: boolean };
type Wears = Partial<Record<Place, Mate>>;

const byTie = (all: Mate[] = []): Group[] => ([2, 1, 0] as Tie[]).map((t) => ({ say: TIES[t], of: all.filter((m) => m.tie === t) }));
/** One of every place, then the next of every place. */
const mixed = (all: Mate[][]) => Array.from({ length: Math.max(0, ...all.map((l) => l.length)) }, (_, i) => all.flatMap((l) => l[i] ?? [])).flat();

/** She begins with the closest there is in every place. One piece on her hand is enough, unless both of them truly belong to this one. */
const atFirst = (own: Place, mates: Mates): Wears => {
  const on: Wears = Object.fromEntries(PLACES.flatMap((p) => (mates[p]?.length ? [[p, mates[p]![0]]] : [])));
  const { hand, ring } = on;
  if (own === "hand" && !ring?.tie) delete on.ring;
  else if (own === "ring" && !hand?.tie) delete on.hand;
  else if (hand && ring && !(hand.tie && ring.tie)) delete on[ring.tie > hand.tie ? "hand" : "ring"];
  return on;
};

/*
  Try it on. Her photograph with this piece and what belongs to it. Under it
  first of all what is of the same design and what matches, of every kind;
  then every kind by itself; then what is like this piece, to be held against
  it on her. A tap puts a piece on her. Then what she has on, each at its own
  price, one line for what the offer takes off, one total, one button.
*/
const Wear = forwardRef<HTMLButtonElement, {
  piece: Piece;
  model: Model;
  mates: Mates;
  /** What is like this piece, its own other colours first. */
  like: Mate[];
  /** What is in her bag already. It counts for the offer. */
  bag: Line[];
  /** What has to be chosen of the piece of this page before it can go in: a ring's size. */
  lack?: string | null;
  onAdd: (pieces: Piece[]) => void;
  onBag: () => void;
  onOpen: (mate: Mate) => void;
}>(({ piece, model, mates: all, like, bag, lack, onAdd, onBag, onOpen }, button) => {
  const own = piece.place;
  const self = useMemo<Mate>(() => ({ key: piece.handle, tie: 2, piece, whole: piece, picks: [] }), [piece]);
  /* Earrings are not tried on with a set that brings its own. */
  const mates = useMemo<Mates>(() => (own === "ear" ? { ...all, neck: all.neck?.filter((m) => !kitOf(m.piece)) } : kitOf(piece) ? { ...all, ear: undefined } : all), [all, own, piece]);
  const first = useMemo(() => atFirst(own, mates), [own, mates]);
  const [did, setDid] = useState<Partial<Record<Place, Did>>>({});
  const does = (p: Place, to: Did) => setDid((was) => ({ ...was, [p]: { ...was[p], ...to } }));
  const wears = useMemo(() => {
    const on: Wears = {};
    PLACES.forEach((p) => {
      const key = did[p]?.key;
      const it = p === own ? like.find((m) => m.key === key) ?? self : key === null ? undefined : mates[p]?.find((m) => m.key === key) ?? first[p];
      if (it) on[p] = it;
    });
    if (kitOf(on.neck?.piece) && own !== "ear" && !did.ear?.key) delete on.ear;
    return on;
  }, [did, own, self, like, mates, first]);
  const on = useMemo<On>(() => Object.fromEntries(PLACES.flatMap((p) => (wears[p] ? [[p, wears[p]!.piece]] : []))), [wears]);
  const held = heldOf(bag);
  const here = (p: Place) => held.has(wears[p]!.key);
  /* She sees it on her all the same; but it is sold out, or ordered ahead and paid on its own. */
  const apart = piece.out ? "Sold out" : piece.pre ? "Pre-order" : null;
  const isApart = (p: Place) => !!apart && wears[p] === self;
  /* A ring in sizes goes in once she has chosen one that it can be had in. */
  const sizeOf = (p: Place) => {
    const { whole, picks } = wears[p]!;
    const at = whole.choice?.findIndex((c) => c.name === "Size") ?? -1;
    return did[p]?.size && at >= 0 && canBe(whole, picks, at, did[p]!.size!) ? did[p]!.size : undefined;
  };
  const open = (p: Place) => !!openSize(wears[p]!) && !sizeOf(p);
  /* At first she takes this one and what is closest to it; without this one, the closest two. The others are hers to add. */
  const near = PLACES.filter((p) => p !== own && first[p] && !openSize(first[p]!))
    .sort((a, b) => first[b]!.tie - first[a]!.tie || first[a]!.piece.price - first[b]!.piece.price)
    .slice(0, apart ? 2 : 1);
  /* This one, then the others, the closest first; of those equally close, the ones she begins with. */
  const places = PLACES.filter((p) => wears[p]).sort((a, b) => Number(b === own) - Number(a === own) || wears[b]!.tie - wears[a]!.tie || Number(near.includes(b)) - Number(near.includes(a)));
  const wants = (p: Place) => !isApart(p) && !open(p) && (did[p]?.want ?? (p === own || near.includes(p)));
  const itOf = (p: Place) => {
    const { whole, picks, piece: it } = wears[p]!;
    const size = sizeOf(p);
    return size ? chosenOf(whole, picks.map((x, i) => (whole.choice![i].name === "Size" ? size : x))) : it;
  };
  const picks = places.filter((p) => !here(p) && wants(p)).map(itOf);
  const inBag = bag.map((l) => ({ ...l.piece, quantity: l.quantity }));
  const before = sumOf(inBag);
  const after = sumOf([...inBag, ...picks]);
  const next = nextRate(after.pieces);
  const total = (s: typeof after) => s.total + s.off;
  /* The closest one she has not ticked, and how much more it would be with it. */
  const left = places.find((p) => !here(p) && !wants(p) && !isApart(p) && !open(p));
  const more = left && picks.length ? sumOf([...inBag, ...picks, itOf(left)]) : null;
  /* With nothing left to add, the figures are those of her bag; else what these bring to it. */
  const done = !picks.length && before.pieces > 0;
  const missing = picks.includes(piece) && lack;

  /* What there is to choose from. */
  const others = PLACES.filter((p) => p !== own && mates[p]?.length);
  const rows = useMemo(() => {
    const lists = PLACES.filter((p) => p !== own).map((p) => mates[p] ?? []);
    /* Where nothing truly matches, what goes with it stands there too. */
    const plain = lists.filter((l) => l.length && !l[0].tie).map((l) => l.slice(0, 2));
    const match = byTie([...mixed(lists.map((l) => l.filter((m) => m.tie))), ...mixed(plain)]);
    return { match, like: [{ say: "This piece", of: [self] }, { say: "Other colours", of: like.filter((m) => m.tie === 2) }, { say: "Similar", of: like.filter((m) => m.tie < 2) }] } as Partial<Record<Tab, Group[]>>;
  }, [mates, like, self, own]);
  const tied = rows.match!.some((g) => g.of.some((m) => m.tie));
  const tabs = [["match", tied ? "Matching" : "Goes with it"], ...others.map((p) => [p, ROWS[p]]), ...(like.length ? [["like", "Similar"]] : [])] as [Tab, string][];
  const [tab, setTab] = useState<Tab>("match");
  const at = tabs.some(([t]) => t === tab) ? tab : "match";
  const row = useMemo(() => (rows[at] ?? byTie(mates[at as Place])).filter((g) => g.of.length), [rows, mates, at]);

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
    if (!seen || saving()) return;
    let on = true;
    void fetchInTurn([...new Set(row.flatMap((g) => g.of.map((m) => partOf(m.piece.her.lay?.src).file)))], () => on);
    return () => void (on = false);
  }, [seen, row]);
  /* A tap puts it on her, or looks at what she has on from nearer; one more takes it off again. */
  const take = (m: Mate) => {
    const p = m.piece.place;
    const worn = wears[p]?.key === m.key;
    navigator.vibrate?.(5);
    if (worn && (eye !== p || m === self)) return send(p);
    if (worn) {
      setDid((was) => ({ ...was, [p]: p === own ? {} : { key: null } }));
      return send(p === own ? p : null);
    }
    setDid((was) => ({ ...was, [p]: m === self ? {} : { key: m.key, want: true, open: !!openSize(m) }, ...(p === "neck" && kitOf(m.piece) && { ear: {} }) }));
    send(p);
  };
  return (
    <section className="ca-wear" aria-label="Try it on">
      <h2 className="ca-h">Try it on</h2>
      <div className="ca-try">
        <OnHer model={model} on={on} eye={eye} onEye={send} onSeen={onSeen} />
        <button type="button" onClick={() => send(eye ? null : wears[last.current] ? last.current : own)}>
          {eye ? "See the whole look" : "See it closer"}
        </button>
      </div>
      <div className="ca-change" role="group" aria-label="What to try on with it">
        {tabs.map(([t, say]) => (
          <button key={t} type="button" aria-pressed={t === at} onClick={() => (setTab(t), send(t === "match" ? null : t === "like" ? own : wears[t] ? t : null))}>
            {say}
          </button>
        ))}
      </div>
      <div key={at} className="ca-row" role="group" aria-label={tabs.find(([t]) => t === at)![1]}>
        {row.map((g) =>
          g.of.map((m, i) => (
            <button
              key={m.key}
              type="button"
              data-first={!i || undefined}
              aria-pressed={wears[m.piece.place]?.key === m.key}
              aria-label={`${m.piece.name}${m.piece.chosen ? `, ${m.piece.chosen}` : ""}, ${rupees(m.piece.price)}. ${g.say}`}
              onClick={(e) => {
                e.currentTarget.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
                take(m);
              }}
            >
              {!i && !(at === "match" && !tied) && <small aria-hidden="true">{g.say}</small>}
              <Cut piece={m.piece} small loading="lazy" />
            </button>
          )),
        )}
      </div>
      <ul className="ca-lines">
        {places.map((p) => {
          const m = wears[p]!;
          const it = itOf(p);
          const { name, under: fit } = linesOf(it);
          /* A ring still to be chosen in its size says which there are. */
          const under = open(p) ? [it.chosen, lower(noteOf(m.whole) ?? "")].filter(Boolean).join(", ") : fit;
          const inside = here(p);
          const on = inside || wants(p);
          const not = !inside && isApart(p) ? apart : null;
          const sizes = openSize(m);
          const shows = !!sizes && !inside && !!(did[p]?.open || sizeOf(p));
          return (
            <li key={p} data-off={!on || undefined} data-apart={!!not || undefined} data-other={m !== self || undefined}>
              <button type="button" role="checkbox" aria-checked={on} aria-expanded={sizes && !inside ? shows : undefined} disabled={inside || !!not} onClick={() => (open(p) ? does(p, { open: !did[p]?.open, want: true }) : does(p, { want: !on }))}>
                <Tick on={on} />
                <Cut piece={it} small loading="lazy" />
                <span>
                  <b>{name}</b>
                  <small>{not === "Pre-order" ? "Ordered on its own, above" : m.tie && p !== own ? [TIES[m.tie], lower(under)].filter(Boolean).join(", ") : under}</small>
                </span>
                <span className="ca-price">{inside ? "In your bag" : not ?? rupees(it.price)}</span>
              </button>
              {m !== self && (
                <button type="button" className="ca-link ca-lines__see" onClick={() => onOpen(m)} aria-label={`View ${it.name} on its own page`}>
                  View
                </button>
              )}
              {shows && <Choose piece={m.whole} only="Size" picks={m.picks.map((x, i) => (m.whole.choice![i].name === "Size" ? sizeOf(p) : x))} onPick={(to) => does(p, { want: true, size: to.find((_, i) => m.whole.choice![i].name === "Size") })} />}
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
        {after.rate > 0 && next && !done && !more && (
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
        {more && (
          <p className="ca-sum__two">
            <button type="button" className="ca-link" onClick={() => does(left!, { want: true })}>
              Add the {WORD[left!]} she wears, {rupees(more.total - after.total)} more{more.rate > after.rate && `: extra ${percent(more.rate)} off ${allOf(more.pieces)}`}
            </button>
          </p>
        )}
      </div>
      <button ref={button} type="button" className="ca-buy" disabled={!picks.length && !bag.length} onClick={() => (picks.length ? onAdd(picks) : onBag())}>
        {missing ? (missing === "Choose your size" ? "Choose your ring size first" : missing) : picks.length > 1 ? `Add ${allOf(picks.length)} to bag` : picks.length ? "Add to bag" : bag.length ? "View your bag" : "Add to bag"}
      </button>
    </section>
  );
});
Wear.displayName = "Wear";

export default Wear;
