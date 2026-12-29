import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useBackToClose } from "@/hooks/useBackToClose";
import { KINDS, plain, type Kind, type View } from "../All";
import { listOf } from "../bits";
import { entryOf } from "../find";
import type { Ways } from "../Head";
import Menu, { type Tip } from "../Menu";
import type { Piece } from "../types";
import { index, lightOf, type Book } from "./catalogue";
import { asksOf } from "./asks";
import { plainOf, useAhead, useGo, type Spot } from "./go";
import Saved, { useStill } from "./Saved";
import { searchOf } from "./view";
import { toTop, useWhite } from "./white";

/* What is looked for most readily, and where in the shop it stands. */
type Way = [say: string, kind: Kind, words: string[], tones?: string[]];
/* In the menu, under each kind: the words are short there. */
const SUBS: Record<Kind, Way[]> = {
  All: [["Hearts", "All", ["Hearts"]], ["Pearls", "All", [], ["pearl"]], ["Under ₹1,000", "All", ["p1"]]],
  Earrings: [["Hoops", "Earrings", ["Hoops"]], ["Studs", "Earrings", ["Studs"]], ["Drops", "Earrings", ["Drops"]]],
  Necklaces: [["Pendants", "Necklaces", ["Pendants"]], ["Chains", "Necklaces", ["Chains"]], ["Sets", "Necklaces", ["Sets"]]],
  Bracelets: [["Tennis", "Bracelets", ["Tennis"]], ["Bangles & cuffs", "Bracelets", ["Bangles"]]],
  Rings: [["Adjustable", "Rings", ["Adjustable"]], ["Bands", "Rings", ["Bands"]]],
};
const TIPS: Way[] = [["Hoops & huggies", "Earrings", ["Hoops"]], ["Studs", "Earrings", ["Studs"]], ["Pendants", "Necklaces", ["Pendants"]], ["Chains", "Necklaces", ["Chains"]], ["Tennis bracelets", "Bracelets", ["Tennis"]], ["Bangles & cuffs", "Bracelets", ["Bangles"]], ["Adjustable rings", "Rings", ["Adjustable"]], ["Hearts", "All", ["Hearts"]], ["Pearls", "All", [], ["pearl"]], ["Under ₹1,000", "All", ["p1"]]];
const FACES = ["cushion-halo-ring", "woven-gold-hoops", "bold-nocturne-chain", "prism-riviere-bracelet", "baguette-eternity-band"];

/* Every piece with the words it can be found by: its kind, its colours, what a shopper calls it. */
const label = new Map<string, string>([...index.words.map((w) => [w.key, w.label] as const), ...index.marks.map((m) => [m.key, m.say] as const)]);
const says = (keys: string[]) => keys.filter((k) => !/^p\d/.test(k)).map((k) => label.get(k) ?? "");
const listFor = (book: Book) => book.cards.flatMap((c) => c.of.map((p, i) => entryOf(p, [c.kind, p.colour ?? "", p.made ?? "", ...says(c.each[i]), ...says(c.words), ...(p.choice ?? []).flatMap((x) => (x.name === "Size" ? [] : x.of.map((o) => o.say)))])));

/* Kept for as long as the shop is open: what she has looked at, and what she had typed when Back leads her to where she typed it. */
let visited: string[] = [];
let typed: string | undefined;
/* The list has been changed for another one in the same place: it begins at its top. */
let anew = false;

const SHOP = "/jewellery";
const isKind = (path: string) => KINDS.some((k, i) => i && listOf(k) === path);

/**
 * What stands round every page of the new look: the header's ways, the menu
 * with its search, whom to ask, and the ways to a piece, to a list and back.
 */
export const useFrame = ({ book, now, piece, name, view, onColour }: {
  book: Book;
  /** The kind of pieces she is among. */
  now?: Kind;
  /** The piece whose page this is. */
  piece?: Piece;
  /** What this list is called. */
  name?: string;
  /** How this list is looked at. */
  view?: View;
  /** To another colour of the same piece. */
  onColour?: (piece: Piece) => void;
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const how = useNavigationType();
  const go = useGo();
  const { isDrawerOpen, setDrawerOpen } = useCart();
  const wishes = useWishlist();
  const [menu, setMenu] = useState(false);
  const [seek, setSeek] = useState(false); // the menu was opened to look for something
  const [again, setAgain] = useState<string>(); // what she had looked for, when she comes back to it
  const { requestClose: shut, closeThen } = useBackToClose("caList", menu, setMenu);
  const at = useRef({ location, piece, name, view, onColour });
  at.current = { location, piece, name, view, onColour };

  useWhite();
  useStill();
  useLayoutEffect(() => {
    if (anew) toTop();
    anew = false;
  }, [location.key]);

  /* Back to what she had looked for, as she left it. */
  useEffect(() => {
    if (!typed || how !== "POP") return;
    setAgain(typed);
    typed = undefined;
    setSeek(false);
    setMenu(true);
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  useAhead();

  const handle = piece?.handle;
  const family = piece?.family;
  useEffect(() => {
    if (handle) visited = [handle, ...visited.filter((h) => h !== handle && (!family || lightOf(h)?.family !== family))].slice(0, 7);
  }, [handle, family]);

  /* To a list. Back leads from every kind to the whole shop, and not through all the kinds she has looked at. */
  const turn = useCallback(
    (to: string) => {
      const { location, piece } = at.current;
      const { pathname, search } = location;
      const path = to.split("?")[0];
      if (!piece && pathname + search === to) return toTop();
      const root = pathname === SHOP;
      /* Another kind in the place of this one, or this one narrowed down otherwise; everything else is a step of its own. */
      const same = !piece && (path === SHOP || isKind(path)) && (root ? path === SHOP : isKind(pathname));
      if (!same) return navigate(to, { state: !piece && root ? ({ all: !search } satisfies Spot) : undefined });
      const all = (location.state as Spot | null)?.all;
      if (to === SHOP && all) return navigate(-1);
      anew = true;
      navigate(to, { replace: true, state: { all: all && path !== SHOP } satisfies Spot });
    },
    [navigate],
  );
  /* In the order she has chosen, and without what is sold out, if she does not want to see that. */
  const kind = useCallback(
    (k: Kind) => {
      const v = at.current.view;
      turn(listOf(k) + (v ? searchOf({ sort: v.sort, stock: v.stock }) : ""));
    },
    [turn],
  );
  const open = useCallback(
    (p: Piece, asked?: string) =>
      closeThen(() => {
        const { location, piece, name, onColour } = at.current;
        const to = lightOf(plainOf(p));
        /* It is the page she is on, or another colour of it: then it only goes to its top. */
        if (piece && to?.family && to.family === piece.family && to.handle !== piece.handle) {
          onColour?.(p);
          return toTop();
        }
        go(p, asked ? { asked } : piece ? undefined : { from: location.pathname, said: name });
      }),
    [closeThen, go],
  );
  const leave = useCallback(
    (to: string) =>
      closeThen(() => {
        const { pathname, search } = at.current.location;
        /* It is where she is: then only to its top. */
        if (pathname + search === to) return toTop();
        return to.startsWith(SHOP) ? turn(to) : navigate(to);
      }),
    [closeThen, navigate, turn],
  );

  const spot = location.state as Spot | null;
  /* Up to the pieces of its kind; or back to the very spot in the shop, or to the search, that she came from. */
  const up = useCallback(() => {
    const { from, asked } = (at.current.location.state as Spot | null) ?? {};
    typed = asked;
    if (asked || from) navigate(-1);
    else kind(now ?? "All");
  }, [kind, navigate, now]);
  const trailed = spot?.asked ? `Results for “${spot.asked}”` : spot?.from ? spot.said : undefined;

  const ways = useMemo<Ways>(() => ({ of: KINDS, now, onPick: (k) => kind(k as Kind) }), [kind, now]);
  const [tips, subs] = useMemo(() => {
    const way = ([say, k, words, tones = []]: Way): Tip => {
      const to = listOf(k) + searchOf({ ...plain, words, tones });
      return { say, to, go: () => closeThen(() => turn(to)) };
    };
    return [TIPS.map(way), Object.fromEntries(KINDS.map((k) => [k, SUBS[k].map(way)]))];
  }, [closeThen, turn]);
  const asks = useMemo(() => asksOf(leave, piece && `the ${piece.name}`), [leave, piece]);

  /* What the menu is made of is only put together for whoever opens it. */
  const [used, setUsed] = useState(false);
  const list = useMemo(() => (used || menu ? listFor(book) : []), [used, menu, book]);
  useEffect(() => {
    if (menu) setUsed(true);
  }, [menu]);
  const seen = useMemo(() => (menu ? visited.filter((h) => h !== handle).map(book.find).filter((p): p is Piece => !!p).slice(0, 6) : []), [menu, handle, book]);
  const faces = useMemo(() => FACES.map((h) => book.find(h)?.tile?.piece), [book]);
  const ask = (to: boolean) => () => {
    setAgain(undefined);
    setSeek(to);
    setMenu(true);
  };
  return {
    ways, asks, open, kind, up, trailed, leave,
    bag: isDrawerOpen,
    onMenu: ask(false),
    onFind: ask(true),
    onHome: () => leave("/"),
    onBag: useCallback(() => setDrawerOpen(true), [setDrawerOpen]),
    menu: (
      <>
        <Saved />
        <div className="ca">
          <Menu
            open={menu} seek={seek} again={again} of={KINDS} faces={faces} made={index.made} list={list} tips={tips} subs={subs}
            also={[{ say: wishes.totalItems ? `Wishlist (${wishes.totalItems})` : "Wishlist", go: () => closeThen(() => wishes.setDrawerOpen(true)) }]}
            seen={seen} now={now} asks={asks} onPick={(k) => closeThen(() => kind(k as Kind))} onOpen={open} onClose={shut}
          />
        </div>
      </>
    ),
  };
};
