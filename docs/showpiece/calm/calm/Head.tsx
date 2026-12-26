import { useEffect, useRef, useState } from "react";
import NairaWordmark from "@/components/NairaWordmark";

/** Menu, name, bag. It leaves as the page is read downwards and comes back on the first move up. */
const Head = ({ count, onBag, onMenu, onHome }: { count: number; onBag: () => void; onMenu: () => void; onHome: () => void }) => {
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
    <header className="ca-head" data-away={away || undefined} onFocus={() => setAway(false)}>
      <button type="button" onClick={onMenu} aria-label="Menu">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M2 8.5h20M2 15.5h20" />
        </svg>
      </button>
      <button type="button" className="ca-head__name" onClick={onHome} aria-label="Naira, to the top of the page">
        <NairaWordmark still className="ca-mark" />
      </button>
      <button type="button" onClick={onBag} aria-label={count ? `Open your bag, ${count} ${count === 1 ? "piece" : "pieces"}` : "Open your bag, empty"}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M4 8.5h16v12.5H4zM8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5" />
        </svg>
        {count > 0 && <span key={count}>{count}</span>}
      </button>
    </header>
  );
};

export default Head;
