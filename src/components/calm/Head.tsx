import { useEffect, useRef, useState } from "react";
import NairaWordmark from "@/components/NairaWordmark";
import { listOf, Own, To } from "./bits";
import Line from "./Line";
import type { Asks } from "./types";
import { useWide } from "./useWide";

/** The kinds of pieces, for the header of a wide page. */
export type Ways = { of: readonly string[]; now?: string; onPick: (kind: string) => void };

/** Menu, name, what she looks for, bag; and right below it, in one line, what every order gets. It leaves as the page is read downwards and comes back on the first move up. On a computer it stays, with the kinds of pieces at its left. */
const Head = ({ count, stay, ways, asks, onBag, onMenu, onFind, onHome }: { count: number; ways?: Ways; asks: Asks; /** It does not leave: there is something in the bag. */ stay?: boolean; onBag: () => void; onMenu: () => void; /** The menu, ready to be typed into. */ onFind: () => void; onHome: () => void }) => {
  const wide = useWide() && !!ways;
  const [away, setAway] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    let turn = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      if (y > last.current && y > 60) {
        turn = y;
        setAway(true);
      } else if (y < 60 || turn - y > 24) setAway(false);
      last.current = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <>
      <header className="ca-head" data-away={(away && !stay && !wide) || undefined} data-wide={wide || undefined} data-stay={stay || undefined} onFocus={() => setAway(false)}>
        {wide ? (
          <nav className="ca-head__ways" aria-label="Kinds of pieces">
            {ways!.of.map((k, i) => (
              <To key={k} to={listOf(k)} aria-current={k === ways!.now || undefined} onGo={() => ways!.onPick(k)}>
                {i ? k : "Shop all"}
              </To>
            ))}
          </nav>
        ) : (
          <button type="button" onClick={onMenu} aria-label="Menu">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M2 8.5h20M2 15.5h20" />
            </svg>
          </button>
        )}
        <To to="/" className="ca-head__name" onGo={onHome} aria-label="Naira Flore, home">
          <NairaWordmark ink className="ca-mark" />
        </To>
        {wide && (
          <Own asks={asks} to="/customize" className="ca-head__made">
            Custom outfits
          </Own>
        )}
        <button type="button" className="ca-head__find" onClick={onFind} aria-label="Search">
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
            <circle cx="8.6" cy="8.6" r="5.9" />
            <path d="M13 13l4.4 4.4" />
          </svg>
          {wide && "Search"}
        </button>
        <button type="button" className="ca-head__bag" onClick={onBag} aria-label={count ? `Open your bag, ${count} ${count === 1 ? "piece" : "pieces"}` : "Open your bag, empty"}>
          {/* With something in it the bag is full, and says how many. */}
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" data-full={count > 0 || undefined}>
            <path d={count ? "M2.5 7.5h19V22h-19z" : "M4 8.5h16v12.5H4z"} />
            <path d={count ? "M8 7.5V6a4 4 0 0 1 8 0v1.5" : "M8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5"} />
          </svg>
          {count > 0 && <span key={count}>{count}</span>}
          {wide && <em aria-hidden="true">Bag</em>}
        </button>
      </header>
      <Line />
    </>
  );
};

export default Head;
