import { useEffect, useMemo, useRef, useState } from "react";
import { Cross, linesOf, listOf, looksOf, lower, Own, pageOf, Pic, Price, To, want, wantedOf } from "./bits";
import { find, type Entry } from "./find";
import { Help } from "./Story";
import { noteOf } from "./Tile";
import type { Asks, Piece } from "./types";
import { useOver } from "./useOver";
import { useWide } from "./useWide";

/** The shop's other pages, each said once. */
const PAGES = [
  ["Home", "/"],
  ["Gifting", "/gifting"],
  ["Track an order", "/track-order"],
  ["Delivery & returns", "/exchange-return-policy"],
  ["Contact", "/contact"],
  ["Account", "/account"],
] as const;
const MOST = 40; // so many are shown; whoever has more than that types on

/** What tells one from the next that looks like it: how many colours there are, and its size. */
const factOf = (p: Piece) => {
  const n = p.choice?.find((c) => c.name !== "Size")?.of.length ?? 0;
  const size = noteOf(p) ?? (p.pre ? undefined : p.measure);
  const say = [n > 1 && `${n} ${/Metal|Finish/.test(p.choice!.find((c) => c.name !== "Size")!.name) ? "metals" : "colours"}`, size && (n > 1 ? lower(size) : size)].filter(Boolean).join(", ");
  return say.replace(/^[a-z]/, (c) => c.toUpperCase());
};

export type Tip = { say: string; to: string; go: () => void };

/** The shop's kinds of pieces, in large letters, each with one of its pieces; a line to look for one by its name; and where a question goes. */
const Menu = ({ open, seek, again, of, faces, made, list, tips, subs = {}, also = [], seen, now, asks, onPick, onOpen, onClose }: {
  open: boolean;
  /** It was opened to look for something: it can be typed into at once. */
  seek?: boolean;
  /** She comes back to what she had looked for. */
  again?: string;
  of: readonly string[];
  faces: (string | undefined)[];
  /** One of the outfits. */
  made: string;
  /** Every piece, best sellers first. */
  list: Entry[];
  /** Kinds, motifs and prices, each a tap away. */
  tips: Tip[];
  /** Under the name of a kind: what there is of it. */
  subs?: Record<string, Tip[]>;
  /** What opens over the page: the pieces she has kept. */
  also?: { say: string; go: () => void }[];
  /** What she has looked at, the last first. */
  seen: Piece[];
  now?: string;
  asks: Asks;
  onPick: (kind: string) => void;
  onOpen: (piece: Piece, /** What she had typed to find it. */ asked?: string) => void;
  onClose: () => void;
}) => {
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [there, setThere] = useState(false);
  const [ask, setAsk] = useState("");
  useEffect(() => {
    if (open) {
      if (again) setAsk(again);
      return setThere(true);
    }
    const t = window.setTimeout(() => {
      setThere(false);
      setAsk("");
      setTyping(false);
    }, 260);
    return () => clearTimeout(t);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const wide = useWide();
  const [typing, setTyping] = useState(false);
  useOver(there && open, box, onClose);
  useEffect(() => {
    if (there && open && seek) field.current?.focus();
  }, [there, open, seek]);
  const { pieces: found, as, note, asked } = useMemo(() => find(list, ask), [list, ask]);
  if (!there) return null;
  const asking = ask.trim().length > 1;
  /* A piece that comes in the colour she has typed is shown in it, and opens in it; one she has looked at, in the colour she saw it in. */
  const lookOf = (p: Piece) => looksOf(p)?.find((o) => o.tile && (asking ? !o.out && asked.some((w) => o.tone === w || o.say.toLowerCase().startsWith(w)) : o.say === wantedOf(p)));
  const tipped = (
    <ul className="ca-tips" aria-label="Kinds of pieces">
      {tips.map(({ say, to, go }) => (
        <li key={say}>
          <To to={to} onGo={go}>
            {say}
          </To>
        </li>
      ))}
    </ul>
  );
  const rows = (of: Piece[]) => (
    <ul>
      {of.map((p) => (
        <li key={p.handle}>
          <To
            to={pageOf(p, lookOf(p)?.say)}
            onGo={() => {
              const o = lookOf(p);
              if (o) want(p, o.say);
              onOpen(p, asking ? as || ask.trim() : undefined);
            }}
          >
            <i className="ca-found__pic">
              <Pic src={lookOf(p)?.tile ?? p.tile?.piece} loading="lazy" />
            </i>
            <span>
              <b>{linesOf(p).name}</b>
              <small className="ca-price">
                <Price piece={p} />
                {(p.out || p.pre) && <em>{p.out ? "Sold out" : "Pre-order"}</em>}
              </small>
              {factOf(p) && <small>{factOf(p)}</small>}
            </span>
          </To>
        </li>
      ))}
    </ul>
  );
  return (
    <div ref={box} tabIndex={-1} className="ca-over ca-over--side" data-going={!open || undefined} role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <nav className="ca-sheet ca-menu">
        <div className="ca-menu__top">
        <button type="button" className="ca-x" onClick={onClose} aria-label="Close the menu">
          <Cross />
        </button>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            field.current?.blur();
          }}
        >
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <circle cx="8.6" cy="8.6" r="5.6" />
            <path d="M12.8 12.8 17 17" />
          </svg>
          <input ref={field} type="search" value={ask} onChange={(e) => setAsk(e.target.value)} onFocus={() => setTyping(true)} placeholder={`Search ${list.length} pieces`} aria-label="Search the shop" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} />
          {ask && (
            <button type="button" onClick={() => (setAsk(""), field.current?.focus())} aria-label="Clear the search">
              <Cross />
            </button>
          )}
        </form>
        </div>
        {asking ? (
          <div className="ca-found">
            <p className="ca-small" role="status">
              {note && <span>{note} </span>}
              {found.length ? `${found.length} ${found.length === 1 ? "piece" : "pieces"}${as ? ` for “${as}”` : ""}` : `Nothing found for “${ask.trim()}”. Try one of these, a colour or a stone, or ask us below.`}
            </p>
            {found.length ? rows(found.slice(0, MOST)) : tipped}
          </div>
        ) : typing || seek ? (
          <div className="ca-found">
            {tipped}
            {seen.length > 0 && (
              <>
                <p className="ca-small">You looked at</p>
                {rows(seen)}
              </>
            )}
          </div>
        ) : (
          <ul>
            {of.map((kind, i) => (
              <li key={kind} data-subs={!!subs[kind] || undefined}>
                <To to={listOf(kind)} aria-current={kind === now || undefined} onGo={() => onPick(kind)}>
                  <span className="ca-h">{i ? kind : "Shop all"}</span>
                  {faces[i] && <Pic src={faces[i]} />}
                </To>
                {subs[kind] && (
                  <p>
                    {subs[kind].map(({ say, to, go }) => (
                      <To key={say} to={to} onGo={go}>
                        {say}
                      </To>
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
        {/* The shop makes two things. The other one stands beside the jewellery, not among it, and is always in sight. */}
        {!asking && !typing && !seek && (
          <Own asks={asks} to="/customize" className="ca-menu__made">
            <span>
              <b className="ca-h">Custom outfits</b>
              <small>Made to your measurements</small>
            </span>
            <Pic src={made} />
          </Own>
        )}
        <footer className="ca-small">
          <Help asks={asks} of={PAGES} also={also} first={3} label="The shop's other pages" />
          <p>
            Questions?{" "}
            <a className="ca-link" href={asks.href} target="_blank" rel="noopener noreferrer">
              WhatsApp {asks.number}
            </a>
          </p>
        </footer>
      </nav>
    </div>
  );
};

export default Menu;
