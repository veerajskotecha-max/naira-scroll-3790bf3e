import { useEffect, useMemo, useRef, useState } from "react";
import { Cross, linesOf, Pic, Price } from "./bits";
import { find, type Entry } from "./find";
import type { Asks, Piece } from "./types";
import { useOver } from "./useOver";
import { useWide } from "./useWide";

const MOST = 40; // so many are shown; whoever has more than that types on

/** The shop's kinds of pieces, in large letters, each with one of its pieces; a line to look for one by its name; and where a question goes. */
const Menu = ({ open, of, faces, list, now, asks, onPick, onOpen, onClose }: {
  open: boolean;
  of: readonly string[];
  faces: (string | undefined)[];
  /** Every piece, best sellers first. */
  list: Entry[];
  now?: string;
  asks: Asks;
  onPick: (kind: string) => void;
  onOpen: (piece: Piece) => void;
  onClose: () => void;
}) => {
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [there, setThere] = useState(false);
  const [ask, setAsk] = useState("");
  useEffect(() => {
    if (open) return setThere(true);
    const t = window.setTimeout(() => {
      setThere(false);
      setAsk("");
    }, 260);
    return () => clearTimeout(t);
  }, [open]);
  const wide = useWide();
  useOver(there && open, box, onClose);
  useEffect(() => {
    if (there && open && wide) field.current?.focus();
  }, [there, open, wide]);
  const found = useMemo(() => find(list, ask), [list, ask]);
  if (!there) return null;
  const asking = ask.trim().length > 1;
  return (
    <div ref={box} tabIndex={-1} className="ca-over ca-over--side" data-going={!open || undefined} role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <nav className="ca-sheet ca-menu">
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
          <input ref={field} type="search" value={ask} onChange={(e) => setAsk(e.target.value)} placeholder={`Search ${list.length} pieces`} aria-label="Search the shop" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} />
          {ask && (
            <button type="button" onClick={() => (setAsk(""), field.current?.focus())} aria-label="Clear the search">
              <Cross />
            </button>
          )}
        </form>
        {asking ? (
          <div className="ca-found">
            <p className="ca-small" role="status">
              {found.length ? `${found.length} ${found.length === 1 ? "piece" : "pieces"}` : "Nothing like that. Try a kind, a colour or a stone, or ask us below."}
            </p>
            <ul>
              {found.slice(0, MOST).map((p) => (
                <li key={p.handle}>
                  <button type="button" onClick={() => onOpen(p)}>
                    <Pic src={p.tile?.piece} loading="lazy" />
                    <span>
                      <b>{linesOf(p).name}</b>
                      <small className="ca-price">
                        <Price piece={p} />
                        {(p.out || p.pre) && <em>{p.out ? "Sold out" : "Pre-order"}</em>}
                      </small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ul>
            {of.map((kind, i) => (
              <li key={kind}>
                <button type="button" aria-current={kind === now || undefined} onClick={() => onPick(kind)}>
                  <span className="ca-h">{i ? kind : "Shop all"}</span>
                  {faces[i] && <Pic src={faces[i]} />}
                </button>
              </li>
            ))}
          </ul>
        )}
        <footer className="ca-small">
          {!asking && (
            <>
              <p>Free delivery in 3–5 working days</p>
              <p>Faulty on arrival? Tell us within 7 days</p>
            </>
          )}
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
