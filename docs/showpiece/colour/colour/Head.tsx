import { useEffect, useRef, useState } from "react";
import NairaWordmark from "@/components/NairaWordmark";

/*
  Menu, name, bag. Clear over the opening, on the page's colour anywhere else.
  It leaves as the page is read downwards and comes back on the first move up.
*/
const Head = ({ count, onBag, onMenu, onHome }: { count: number; onBag: () => void; onMenu: () => void; onHome?: () => void }) => {
  const [state, setState] = useState<"top" | "away" | "back">("top");
  const last = useRef(0);
  useEffect(() => {
    let turn = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      if (y < 24) setState("top");
      else if (y > last.current) {
        turn = y;
        setState("away");
      } else if (turn - y > 28) setState("back");
      last.current = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className="cl-head" data-state={state}>
      <button type="button" className="cl-head__btn" onClick={onMenu} aria-label="Menu">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M2 8.5h20M2 15.5h13" /></svg>
      </button>
      <button type="button" className="cl-head__mark" onClick={onHome} aria-label="Naira, to the top of the page">
        <NairaWordmark still className="cl-mark" />
      </button>
      <button type="button" className="cl-head__btn cl-head__bag" onClick={onBag} aria-label={count ? `Open your bag, ${count} ${count === 1 ? "piece" : "pieces"}` : "Open your bag, empty"}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4.5 8.5h15v12h-15zM8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5" /></svg>
        {count > 0 && <span key={count}>{count}</span>}
      </button>
    </header>
  );
};

export default Head;
