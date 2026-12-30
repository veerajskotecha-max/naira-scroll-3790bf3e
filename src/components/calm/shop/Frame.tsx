import { lazy, Suspense, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { listOf } from "../bits";
import Head, { type Ways } from "../Head";
import { KINDS } from "../kinds";
import { Foot } from "../Story";
import { asksOf } from "./asks";
import Saved, { useStill } from "./Saved";
import { toTop, useWhite } from "./white";
import "../calm.css";

/*
  What stands round every page that has no list of pieces of its own: the
  header, the foot and the menu. What the menu knows of all the pieces comes
  once the page has come to rest, or with the first tap on it, as the bag does.
*/
const FrameMenu = lazy(() => import("./FrameMenu"));
const REST = 2500;
/* It has been here: from then on it stands from the start, so what she had looked for is there when Back leads to it. */
let come = false;

const Frame = ({ children, loose }: { children: ReactNode; /** The page has a width and letters of its own. */ loose?: boolean }) => {
  const { totalItems, setDrawerOpen } = useCart();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const here = pathname + search;
  useWhite();
  useStill();
  const go = useCallback((to: string) => (to === here ? toTop() : navigate(to)), [here, navigate]);
  const ways = useMemo<Ways>(() => ({ of: KINDS, onPick: (k) => go(listOf(k)) }), [go]);
  const asks = useMemo(() => asksOf(go), [go]);

  const [there, setThere] = useState(come);
  const [asked, setAsked] = useState<{ find: boolean }>();
  useEffect(() => {
    if (there) return void (come = true);
    const t = window.setTimeout(() => setThere(true), REST);
    return () => clearTimeout(t);
  }, [there]);
  const ask = (find: boolean) => () => {
    setAsked({ find });
    setThere(true);
  };
  const foot = <Foot asks={asks} ways={ways} />;
  return (
    <>
      <Saved />
      <div className="ca ca--page" data-loose={loose || undefined}>
        <Head count={totalItems} stay={totalItems > 0} ways={ways} asks={asks} onBag={() => setDrawerOpen(true)} onMenu={ask(false)} onFind={ask(true)} onHome={() => go("/")} />
        {!loose && children}
        {!loose && foot}
      </div>
      {loose && children}
      {loose && <div className="ca ca--page">{foot}</div>}
      {there && (
        <Suspense fallback={null}>
          <FrameMenu asked={asked} />
        </Suspense>
      )}
    </>
  );
};

export default Frame;
