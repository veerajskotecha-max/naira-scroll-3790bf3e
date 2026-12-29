import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { canBe, Cross, firstPicks, holds, inLook, linesOf, listOf, looksOf, pageOf, Pic, Price, roomy, Tick, To, want, wantedOf } from "./bits";
import { Marks } from "./Choose";
import { between, EVERY, FIRST } from "./between";
import { calm } from "./film";
import { Foot } from "./Story";
import { percent, rateAt, rupees } from "./sums";
import Tile, { noteOf, Put } from "./Tile";
import type { Ways } from "./Head";
import type { Asks, Piece } from "./types";
import { useOver } from "./useOver";
import { useWide } from "./useWide";
import { KINDS, type Kind } from "./kinds";

export { KINDS, type Kind };
/** One card of the shop: a piece, or all the colours of one. */
export type Card = { key: string; name: string; kind: string; of: Piece[]; /** The words a shopper uses for it, and the colours it has. */ words: string[]; tones: string[]; /** The same for each one of them. */ each: string[][]; /** The page is about one metal: what comes in several stands there in that one. */ metal?: RegExp; /** Its place among the newest, the newest first. */ age?: number };
export type Word = { key: string; label: string; group: string };
export type Sort = "best" | "new" | "low" | "high";
/** How the shop is looked at. It is kept while she is on a piece's page. */
export type View = { on: boolean; words: string[]; tones: string[]; stock: boolean; sort: Sort; /** What it may cost, from a link that says so. */ price?: { over?: number; under?: number } };
export const plain: View = { on: false, words: [], tones: [], stock: false, sort: "best" };

const SORTS: [Sort, string][] = [
  ["best", "Bestsellers first"],
  ["new", "Newest first"],
  ["low", "Price, low to high"],
  ["high", "Price, high to low"],
];
const there = (p: Piece) => !p.out && !p.pre;

/** Studs or hoops, and with a heart: any word of a group, every group that has one. The colours the same way. */
const fits = (card: Card, view: View, words: Word[]) => {
  const asked = words.filter((w) => view.words.includes(w.key));
  return [...new Set(asked.map((w) => w.group))].every((g) => asked.some((w) => w.group === g && card.words.includes(w.key))) && (!view.tones.length || view.tones.some((t) => card.tones.includes(t))) && (!view.stock || card.of.some(there)) && (!view.price || card.of.some((p) => p.price >= (view.price!.over ?? 0) && p.price <= (view.price!.under ?? Infinity)));
};
/** "Under ₹1,500", for a link that asks for 1,499.99 at most. */
const priceSaid = ({ over, under }: NonNullable<View["price"]>) => (under !== undefined && over !== undefined ? `${rupees(Math.ceil(over))} to ${rupees(Math.ceil(under))}` : under !== undefined ? `Under ${rupees(Math.ceil(under))}` : `Over ${rupees(Math.floor(over ?? 0))}`);

/** Every colour of a piece as one of its stones. A tap shows it in that colour, here in the shop. */
const ROOM = 6; // so many are wide enough for a thumb, side by side under a photograph
const Stones = ({ card, now, onPick, onOpen }: { card: Card; now: Piece; onPick: (piece: Piece) => void; onOpen: () => void }) => {
  const all = card.of.length > ROOM ? card.of.slice(0, ROOM - 1) : card.of;
  const of = all.some((p) => p.handle === now.handle) ? all : [...all.slice(0, -1), card.of.find((p) => p.handle === now.handle)!];
  return <Marks loading="lazy" label={`Colours of the ${card.name}`} of={of.map((p) => ({ say: p.colour ?? p.name, mark: p.mark, out: p.out, to: pageOf(p), name: p.name, p }))} now={now.colour ?? now.name} rest={card.of.length - of.length} onPick={({ p }) => onPick(p)} onRest={onOpen} />;
};

/** Those of a card that have one of the colours asked for; all of them, if none was. */
const having = (card: Card, tones: string[]) => (tones.length ? card.of.filter((_, n) => card.each[n].some((t) => tones.includes(t))) : card.of);

const One = ({ card, tones, i, on, off, held, onOpen, onAdd }: { card: Card; tones: string[]; i: number; on: boolean; off: boolean; held: Set<string>; onOpen: (piece: Piece) => void; onAdd: (piece: Piece, /** What she sees cannot be had: it asks which one instead. */ ask?: boolean) => void }) => {
  /* The one whose stone she has tapped; until then the first of those asked for that can be had. */
  const [tapped, setTapped] = useState<string>();
  const of = having(card, tones);
  const picked = card.of.find((p) => p.handle === tapped) ?? of.find((p) => !p.out) ?? of[0] ?? card.of[0];
  /* The colour or metal of a single piece: the one asked for or last looked at, then the one she taps. Its page opens in it. */
  const looks = looksOf(picked);
  const [look, setLook] = useState(() => {
    const asked = looks?.filter((o) => o.tile && (tones.length ? !!o.tone && tones.includes(o.tone) : card.metal?.test(o.say)));
    return (asked?.find((o) => !o.out) ?? asked?.[0] ?? (tones.length ? undefined : looks?.find((o) => o.say === wantedOf(picked) && o.tile && !o.out)))?.say;
  });
  /* Until then the one in its photograph, or, if that is sold out or down to its last size, one that can be had. */
  const own = looks?.find((o) => o.tile === picked.tile?.piece);
  const at = picked.choice?.findIndex((c) => c.name !== "Size") ?? -1;
  const shown = look ?? (own && canBe(picked, [], at, own.say) && roomy(picked, at, own.say) ? own.say : looks && firstPicks(picked).find((s) => looks.some((o) => o.say === s)));
  const piece = useMemo(() => inLook(picked, shown, !!look), [picked, shown, look]);
  const many = card.of.length;
  /* Where she wears it in another one than is shown on white, it is that one that is spoken of. */
  const now = on && !look && !looks?.find((o) => o.say === shown)?.her && looks?.some((o) => o.say === picked.her.in) ? picked.her.in : shown;
  /* What she only wears there and is sold out has not been chosen: nothing stands under a line then. */
  const none = !look && !!now && at >= 0 && !canBe(picked, [], at, now);
  const go = (to: (piece: Piece) => void) => () => {
    if (now) want(picked, now);
    to(picked);
  };
  return (
    <Tile list piece={piece} to={pageOf(picked, look)} name={many > 1 ? card.name : undefined} many={many > 1 ? `${many} colours` : undefined} on={on} off={off} eager={i < 4} i={i % 8} held={holds(held, picked, now)} look={now} worn={on && !look} note={on && none ? `Worn in ${now!.toLowerCase()}, sold out` : undefined} onOpen={go(onOpen)} onAdd={go((p) => onAdd(p, !!now && at >= 0 && !canBe(p, [], at, now)))}>
      {many > 1 && <Stones card={card} now={piece} onPick={(p) => setTapped(p.handle)} onOpen={go(onOpen)} />}
      {many === 1 && looks && <Marks loading="lazy" label={`Colours of the ${card.name}`} of={looks} now={none ? undefined : now} onPick={(o) => setLook(o.say)} />}
    </Tile>
  );
};

/** Which pieces, by the words and colours a shopper uses, and in what order. */
const Sift = ({ open, view, words, marks, count, onView, onClose }: { open: boolean; view: View; words: Word[]; marks: { say: string; key: string; mark: string }[]; count: number; onView: (view: View) => void; onClose: () => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const [here, setHere] = useState(false);
  useEffect(() => {
    if (open) return setHere(true);
    const t = window.setTimeout(() => setHere(false), calm() ? 0 : 240);
    return () => clearTimeout(t);
  }, [open]);
  useOver(here && open, box, onClose);
  if (!here) return null;
  const turn = (of: string[], one: string) => (of.includes(one) ? of.filter((x) => x !== one) : [...of, one]);
  const groups = [
    ["style", "Type"],
    ["motif", "Motif"],
    ["wear", "Care"],
    ["price", "Price"],
  ].map(([g, say]) => ({ say, of: words.filter((w) => w.group === g) })).filter((g) => g.of.length);
  return (
    <div ref={box} tabIndex={-1} className="ca-over" data-going={!open || undefined} role="dialog" aria-modal="true" aria-label="Filter & sort" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ca-sheet ca-sift">
        <header>
          <h2 className="ca-h">Filter & sort</h2>
          <button type="button" className="ca-x" onClick={onClose} aria-label="Close">
            <Cross />
          </button>
        </header>
        <div className="ca-sift__in">
          <section aria-label="Colour">
            <h3>Colour</h3>
            <ul className="ca-sift__tones">
              {marks.map((m) => (
                <li key={m.key}>
                  <button type="button" aria-pressed={view.tones.includes(m.key)} onClick={() => onView({ ...view, tones: turn(view.tones, m.key) })}>
                    <Pic src={m.mark} />
                    {m.say}
                  </button>
                </li>
              ))}
            </ul>
          </section>
          {groups.map(({ say, of }) => (
            <section key={say} aria-label={say}>
              <h3>{say}</h3>
              <ul className="ca-sift__words">
                {of.map((w) => (
                  <li key={w.key}>
                    <button type="button" aria-pressed={view.words.includes(w.key)} onClick={() => onView({ ...view, words: turn(view.words, w.key) })}>
                      {w.label}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <section aria-label="Sort by">
            <h3>Sort by</h3>
            <ul className="ca-sift__words" role="radiogroup">
              {SORTS.map(([key, say]) => (
                <li key={key}>
                  <button type="button" role="radio" aria-checked={view.sort === key} onClick={() => onView({ ...view, sort: key })}>
                    {say}
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <button type="button" className="ca-sift__stock" role="checkbox" aria-checked={view.stock} onClick={() => onView({ ...view, stock: !view.stock })}>
            <Tick on={view.stock} />
            Only what is in stock
          </button>
        </div>
        <footer>
          <button type="button" className="ca-link" onClick={() => onView({ ...plain, on: view.on })}>
            Clear
          </button>
          <button type="button" className="ca-buy" onClick={onClose}>
            {count ? `Show ${count} ${count === 1 ? "piece" : "pieces"}` : "Nothing like that yet"}
          </button>
        </footer>
      </div>
    </div>
  );
};

/*
  The whole shop on one page: white, two by two, the photographs from edge to
  edge. One word at the foot of the screen changes all of them at once, from
  the pieces by themselves to her wearing them. Between the rows, now and then,
  one of her photographs as wide as the page (not where she wears all of them
  already).
*/
const All = ({ ways, cards, words, marks, wide, kind, title, view, held, count, asks, sift, onKind, onView, onSift, onOpen, onAdd, onBag, children }: {
  ways: Ways;
  /** What the page is called, where it is not a kind of pieces. */
  title?: string;
  /** What there is to read about it, under the pieces. */
  children?: ReactNode;
  /** Best sellers first. */
  cards: Card[];
  words: Word[];
  marks: { say: string; key: string; mark: string }[];
  /** The pieces whose photograph of her goes from edge to edge, in this order. */
  wide: Piece[];
  kind: Kind;
  view: View;
  held: Set<string>;
  /** So many pieces are in the bag: from then on it is at hand at the foot of the screen. None while something else says so there. */
  count: number;
  asks: Asks;
  /** The filter lies over the page. */
  sift: boolean;
  onKind: (kind: Kind) => void;
  onView: (view: View) => void;
  onSift: (open: boolean) => void;
  onOpen: (piece: Piece) => void;
  onAdd: (piece: Piece, /** What she sees cannot be had: it asks which one instead. */ ask?: boolean) => void;
  onBag: () => void;
}) => {
  const room = useWide();
  const here = useMemo(() => cards.filter((c) => kind === "All" || c.kind === kind), [cards, kind]);
  const shown = useMemo(() => {
    const left = here.filter((c) => fits(c, view, words));
    if (view.sort === "best") return left;
    if (view.sort === "new") return [...left].sort((a, b) => (a.age ?? 0) - (b.age ?? 0));
    const by = view.sort === "low" ? 1 : -1;
    return [...left].sort((a, b) => by * (a.of[0].price - b.of[0].price));
  }, [here, view, words]);
  const pieces = shown.reduce((n, c) => n + having(c, view.tones).length, 0);
  const asked = view.words.length + view.tones.length + Number(view.stock) + Number(!!view.price) + Number(view.sort !== "best");
  const offered = useMemo(() => words.filter((w) => here.some((c) => c.words.includes(w.key))), [words, here]);
  /* Hoops or studs, once she is among the earrings: in sight at the top, and not only in the filter. */
  const styles = kind === "All" ? [] : offered.filter((w) => w.group === "style");
  /* With one of them chosen the page is called after it. */
  const sorts = styles.filter((w) => view.words.includes(w.key));
  const sort = sorts.length === 1 ? sorts[0] : undefined;
  /* What else is chosen, each to be taken off with a tap. */
  const chosen: { say: string; mark?: string; less: View }[] = [
    ...marks.filter((m) => view.tones.includes(m.key)).map((m) => ({ say: m.say, mark: m.mark, less: { ...view, tones: view.tones.filter((t) => t !== m.key) } })),
    ...words.filter((w) => view.words.includes(w.key) && !styles.includes(w)).map((w) => ({ say: w.label, less: { ...view, words: view.words.filter((x) => x !== w.key) } })),
    ...(view.price ? [{ say: priceSaid(view.price), less: { ...view, price: undefined } }] : []),
    ...(view.stock ? [{ say: "In stock", less: { ...view, stock: false } }] : []),
    ...(view.sort !== "best" ? [{ say: SORTS.find(([k]) => k === view.sort)![1], less: { ...view, sort: "best" as Sort } }] : []),
  ];
  /* At the end of a short list there is a way on: the same without what narrowed it down, or everything of its kind. */
  const looser: View | null = chosen.length ? { ...plain, on: view.on, words: sorts.map((w) => w.key) } : sorts.length ? { ...plain, on: view.on } : null;
  const beyond = looser ? here.filter((c) => fits(c, looser, words)).reduce((n, c) => n + c.of.length, 0) : 0;
  /* Her photographs are fetched once she has asked for them, or when the page has come to rest. */
  const [her, setHer] = useState(view.on);
  useEffect(() => {
    if (view.on) return setHer(true);
    const t = window.setTimeout(() => setHer(true), 2600);
    return () => clearTimeout(t);
  }, [view.on]);
  /* What was filtered is seen from its first piece on. */
  const grid = useRef<HTMLUListElement>(null);
  const rise = () => {
    const top = grid.current!.getBoundingClientRect().top + window.scrollY - (room ? 150 : 50);
    if (window.scrollY > top) window.scrollTo(0, top);
  };
  const was = useRef(view);
  useEffect(() => {
    if (sift) {
      was.current = view;
      return;
    }
    const v = was.current;
    was.current = view;
    if (v.words === view.words && v.tones === view.tones && v.stock === view.stock && v.sort === view.sort && v.price === view.price) return;
    rise();
  }, [sift]); // eslint-disable-line react-hooks/exhaustive-deps
  /* From the pieces to her and back, what one is looking at stays where it is: her wide photographs are only between the pieces. */
  const hold = useRef<[Element, number]>();
  useLayoutEffect(() => {
    if (hold.current) window.scrollBy(0, hold.current[0].getBoundingClientRect().top - hold.current[1]);
    hold.current = undefined;
  }, [view.on]);
  const look = (on: boolean) => {
    const at = [...grid.current!.querySelectorAll(".ca-tile")].find((t) => t.getBoundingClientRect().bottom > 160);
    if (at && window.scrollY > 0) hold.current = [at, at.getBoundingClientRect().top];
    navigator.vibrate?.(6);
    onView({ ...view, on });
  };
  const mid = useMemo(
    () => (asked ? [] : between(shown, wide.filter((p) => kind === "All" || here.some((c) => c.of.includes(p))))),
    [asked, wide, kind, here, shown],
  );
  const tones = useMemo(() => marks.filter((m) => here.some((c) => c.tones.includes(m.key))), [marks, here]);

  const only = (one?: Word) => {
    onView({ ...view, words: [...view.words.filter((k) => !styles.some((w) => w.key === k)), ...(one ? [one.key] : [])] });
    rise();
  };
  const subs = styles.length > 1 && (
    <div className="ca-subs" role="group" aria-label={`Kinds of ${kind.toLowerCase()}`}>
      <button type="button" aria-pressed={!styles.some((w) => view.words.includes(w.key))} onClick={() => only()}>
        All {kind.toLowerCase()}
      </button>
      {styles.map((w) => (
        <button key={w.key} type="button" aria-pressed={view.words.includes(w.key)} onClick={() => only(w)}>
          {w.label}
        </button>
      ))}
    </div>
  );

  /* What the photographs show, and the filter: at the foot of a phone, where the thumb is; above the pieces on a computer. */
  const bar = (
    <div className="ca-look" data-wide={room || undefined}>
      <div role="radiogroup" aria-label="What the photographs show">
        {(["The piece", "On her"] as const).map((say, n) => (
          <button key={say} type="button" role="radio" aria-checked={view.on === !!n} onClick={() => look(!!n)}>
            {say}
          </button>
        ))}
      </div>
      {room && subs}
      <button type="button" onClick={() => onSift(true)} aria-label={chosen.length ? `Filter & sort, ${chosen.length} chosen` : "Filter & sort"}>
        <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
          <path d="M1 5.5h9.2M14.8 5.5H17M1 12.5h2.2M7.8 12.5H17" />
          <circle cx="12.5" cy="5.5" r="2.3" />
          <circle cx="5.5" cy="12.5" r="2.3" />
        </svg>
        Filter & sort{chosen.length > 0 && ` (${chosen.length})`}
      </button>
      {count > 0 && !room && (
        <button type="button" className="ca-look__bag" onClick={onBag} aria-label={`Open your bag, ${count} ${count === 1 ? "piece" : "pieces"}`}>
          Bag ({count})
        </button>
      )}
    </div>
  );

  return (
    <>
      <main className="ca-all">
        <div className="ca-h">
          <h1>{title ?? (kind === "All" ? "Shop all" : sort?.label ?? kind)}</h1>
          <small aria-label={`${pieces} pieces`}>{pieces}</small>
        </div>
        {/* On a phone what she has filtered comes first. */}
        {(room || !chosen.length) && (
          <p className="ca-small ca-all__offer">
            {(room || kind === "All") && <span>{room && kind === "All" ? "Everyday jewellery, free" : "Free"} delivery, cash on delivery</span>}{" "}
            {room ? (
              <>
                <span>
                  Extra {percent(rateAt(2))} off any 2, {percent(rateAt(3))} off any 3
                </span>{" "}
                <span>
                  Free {rupees(CHAIN_GIFT.worth)} chain on orders from {rupees(CHAIN_GIFT.minimum)}
                </span>
              </>
            ) : (
              <span>
                {percent(rateAt(2))} off any 2, {percent(rateAt(3))} off any 3, free chain from {rupees(CHAIN_GIFT.minimum)}
              </span>
            )}
          </p>
        )}
        {room ? (
          bar
        ) : (
          <nav className="ca-kinds" aria-label="Kinds of pieces">
            {KINDS.map((k) => (
              <To key={k} to={listOf(k)} aria-current={(k === kind && !title) || undefined} onGo={() => onKind(k)}>
                {k}
              </To>
            ))}
          </nav>
        )}
        {!room && subs}
        {!shown.length && (
          <p className="ca-all__none">
            Nothing like that yet.{" "}
            <button type="button" className="ca-link" onClick={() => onView({ ...plain, on: view.on })}>
              Show everything
            </button>
          </p>
        )}
        {chosen.length > 0 && shown.length > 0 && (
          <div className="ca-asked">
            <p className="ca-small" role="status">
              {pieces} {pieces === 1 ? "piece" : "pieces"}
            </p>
            <ul aria-label="What was filtered by">
              {chosen.map(({ say, mark, less }) => (
                <li key={say}>
                  <button type="button" onClick={() => onView(less)} aria-label={`${say}, take it off`}>
                    {mark && <Pic src={mark} />}
                    {say}
                    <svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true">
                      <path d="M1 1l8 8M9 1L1 9" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <ul ref={grid} className="ca-tiles" key={kind}>
          {shown.map((card, i) => {
            const photo = !view.on && i % EVERY === FIRST ? mid[(i - FIRST) / EVERY] : undefined;
            /* The colour or metal she wears there is the one that is meant. */
            const at = photo?.choice?.findIndex((c) => c.name !== "Size") ?? -1;
            const worn = at >= 0 && photo!.choice![at].of.some((o) => o.say === photo!.her.in) ? photo!.her.in : undefined;
            const as = (then: () => void) => () => {
              if (worn) want(photo!, worn);
              then();
            };
            return [
              <li key={`${card.key} ${view.tones.join()} ${card.metal ?? ""}`} data-right={i % 2 === 1 || undefined}>
                <One card={card} tones={view.tones} i={i} on={view.on} off={!her} held={held} onOpen={onOpen} onAdd={onAdd} />
              </li>,
              photo && (
                <li key={`${photo.handle}-wide`} className="ca-tiles__wide" data-right={((i - 7) / 12) % 2 === 1 || undefined}>
                  <To to={pageOf(photo, worn)} onGo={as(() => onOpen(photo))} aria-label={`View ${photo.name}, worn`}>
                    <i className="ca-wall">
                      <Pic src={photo.her.near} loading="lazy" />
                    </i>
                    <span>
                      <b>{linesOf(photo).name}</b>
                      <small className="ca-price">
                        <Price piece={photo} />
                      </small>
                      {noteOf(photo) && <small>{noteOf(photo)}</small>}
                    </span>
                  </To>
                  <Put piece={photo} held={holds(held, photo, worn)} look={worn} worn name={photo.name} onAdd={as(() => (photo.out ? onOpen(photo) : onAdd(photo, !!worn && !canBe(photo, [], at, worn))))} />
                </li>
              ),
            ];
          })}
        </ul>
        {looser && shown.length > 0 && beyond > pieces && (
          <p className="ca-all__end">
            <button type="button" className="ca-link" onClick={() => (onView(looser), rise())}>
              See all {beyond} {looser.words.length && sort ? sort.label.toLowerCase() : kind === "All" ? "pieces" : kind.toLowerCase()}
            </button>
          </p>
        )}
        {children}
        <Foot asks={asks} ways={ways} />
      </main>
      {!room && bar}
      <Sift open={sift} view={view} words={offered} marks={tones} count={pieces} onView={onView} onClose={() => onSift(false)} />
    </>
  );
};

export default All;
