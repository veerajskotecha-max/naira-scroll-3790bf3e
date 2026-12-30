import { useLayoutEffect, useMemo, useSyncExternalStore } from "react";
import { useCart, type CartItem } from "@/contexts/CartContext";
import { cartKeyOf } from "@/lib/cartLines";
import { cartLineFor } from "@/lib/variants";
import { chosenOf } from "../bits";
import type { Cart, Line, Piece } from "../types";
import type { Book } from "./catalogue";

/*
  The shop's own bag (contexts/CartContext), as the new pages use it.

  Shopify needs a moment for every change. So what she does is shown at once,
  and sent one thing after the other: `coming` is what is on its way into the
  bag, `wished` how many of a line she wants by now. When Shopify has answered,
  its word stands.
*/
type Item = Omit<CartItem, "quantity" | "lineId">;
type Coming = { key: string; piece: Piece; quantity: number; /** She has taken it out again. */ off?: boolean };
let coming: Coming[] = [];
let wished: Record<string, number> = {};
/* What Shopify would not take, and why. The shop's own word of it is gone with the next piece; this one stays until the bag is closed. */
let refused: string[] = [];

/* The shop's bag and its pieces as they were drawn last. */
let shop: ReturnType<typeof useCart> | undefined;
let book: Book | undefined;

const hearers = new Set<() => void>();
let turn = 0;
const tell = () => {
  turn += 1;
  hearers.forEach((f) => f());
};
const hear = (f: () => void) => {
  hearers.add(f);
  return () => void hearers.delete(f);
};

const DRAWN = 60; // by then a change of the shop's bag is on the screen
const rest = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));
let line: Promise<unknown> = Promise.resolve();
let under = 0;
/* A piece that another page of the shop is putting in goes first: until it is in there, nothing can be done to it. */
const others = async () => {
  for (let i = 0; i < 300 && shop?.pending; i++) await rest(100);
};
const next = (job: () => Promise<unknown>) => {
  under += 1;
  line = line
    .then(others)
    .then(job)
    .catch(() => undefined)
    .then(() => {
      under -= 1;
      tell();
    });
};
/** Something is still on its way into the bag, or out of it. */
export const busy = () => under > 0;
/** Everything she has done is in the bag: from then on it can be paid. False, if Shopify takes too long over it. */
export const settled = async (): Promise<boolean> => {
  const start = performance.now();
  const past = (ms: number) => performance.now() - start > ms;
  /* Where it only looks the bag through once more, that is not waited for as long: it is paid as it stands. */
  while (under > 0 || shop?.isLoading || (shop?.isSyncing && !past(8000))) {
    if (past(20000)) return false;
    await rest(80);
  }
  return true;
};
/** Something that has to be said in the bag. */
export const say = (what: string) => {
  if (!refused.includes(what)) refused = [...refused, what];
  tell();
};
/** The bag has been closed: what was said in it is done with. */
export const heard = () => {
  if (!refused.length) return;
  refused = [];
  tell();
};
const answered = async () => {
  for (let i = 0; i < 25 && !book?.live; i++) await rest(100);
};

const RING = "US 6"; // the size a ring that comes in one is put into the bag as
/* What was taken out goes back in as it was. */
const taken = new Map<string, Item>();

/** A piece as the shop's bag takes it. */
const itemOf = (piece: Piece): Item => {
  const back = taken.get(piece.handle);
  if (back) return back;
  const handle = piece.of ?? piece.handle;
  const live = book?.said(handle);
  const whole = book?.find(handle);
  const said = piece.chosen?.split(", ") ?? [];
  const item: Item = live
    ? cartLineFor(live, live.variants?.find((v) => v.id === piece.variantId))
    : {
        id: handle,
        variantId: piece.variantId,
        name: whole?.name ?? piece.name,
        price: piece.price,
        priceLabel: `₹${piece.price.toLocaleString("en-IN")}`,
        currencyCode: "INR",
        image: (piece.whole.thumb ?? piece.tile?.piece ?? "").split("#")[0],
        ...(said.length ? { variantTitle: said.map((s) => s.replace(/^US /, "")).join(" / "), selectedOptions: said.map((s, i) => ({ name: whole?.choice?.[i]?.name ?? "Colour", value: s.replace(/^US /, "") })) } : {}),
      };
  return piece.place === "ring" && !whole?.choice?.some((c) => c.name === "Size") ? { ...item, size: RING } : item;
};

/* A line of the shop's bag as one of the pieces shown here. */
const pieceOf = (item: CartItem, from: Book): Piece => {
  const whole = from.find(item.id);
  const priced = (p: Piece): Piece => ({ ...p, variantId: item.variantId, price: item.price, was: p.was && p.was > item.price ? p.was : undefined });
  if (!whole) {
    const photo = item.image;
    const say = [...new Set([item.variantTitle, item.size])].filter((x) => x && !/^default title$/i.test(x)).join(", ");
    return { handle: say ? `${item.id}~${say}` : item.id, key: item.id, of: say ? item.id : undefined, chosen: say || undefined, name: item.name, price: item.price, variantId: item.variantId, place: "neck", her: { on: "", ar: 1.25, fx: 0.5, fy: 0.5 }, whole: { src: photo, thumb: photo, ar: 1.25 }, tile: { piece: photo }, to: `/products/${item.id}`, bare: true };
  }
  const key = Object.keys(whole.offers ?? {}).find((k) => whole.offers![k].id === item.variantId);
  if (whole.choice && key) return priced(chosenOf(whole, key.split(" / ")));
  const say = whole.choice ? item.variantTitle?.replace(" / ", ", ") : item.size && item.size !== RING ? item.size : undefined;
  return priced(say ? { ...whole, handle: `${whole.handle}~${say}`, of: whole.handle, chosen: say, choice: undefined } : { ...whole, choice: undefined });
};

const change = async (key: string, to: number) => {
  const item = shop?.items.find((i) => cartKeyOf(i) === key);
  if (!item || !shop || (to && item.quantity === to)) return;
  await (to ? shop.updateQuantity(item.id, item.size, to, item.variantId) : shop.removeItem(item.id, item.size, item.variantId));
  await rest(DRAWN);
  /* There were not so many left: it says so, in the shop's own words for it. */
  const kept = shop.items.find((i) => cartKeyOf(i) === key)?.quantity;
  if (kept && kept < to && to > item.quantity) say(`Only ${kept} of ${item.name} left, all in your bag.`);
};

const put = (piece: Piece, quantity: number) => {
  const key = cartKeyOf(itemOf(piece));
  const at = () => coming.find((c) => c.key === key);
  const on = at();
  if (on) {
    if (on.off) coming = coming.map((c) => (c === on ? { ...c, quantity, off: false } : c));
    return;
  }
  if (shop?.items.some((i) => cartKeyOf(i) === key) && wished[key] !== 0) return; // it is in there
  coming = [...coming, { key, piece, quantity }];
  next(async () => {
    /* With the shop's own words and photograph of it, if they are not long in coming. */
    await answered();
    let sent = at()?.off ? 0 : at()?.quantity ?? 0;
    if (sent && shop) {
      await shop.addItem(itemOf(piece), sent);
      await rest(DRAWN);
      if (shop.addError && shop.isDrawerOpen) say(shop.addError);
      /* What she has changed about it meanwhile. */
      for (let c = at(); c && (c.off ? 0 : c.quantity) !== sent; c = at()) {
        sent = c.off ? 0 : c.quantity;
        await change(key, sent);
      }
    }
    taken.delete(piece.handle);
    coming = coming.filter((c) => c.key !== key);
  });
};

const asked = new Set<string>();
const wish = (key: string, quantity: number) => {
  if (coming.some((c) => c.key === key)) {
    coming = coming.map((c) => (c.key === key ? (quantity ? { ...c, quantity, off: false } : { ...c, off: true }) : c));
    return;
  }
  wished = { ...wished, [key]: quantity };
  if (asked.has(key)) return; // that one takes the newest wish along
  asked.add(key);
  next(async () => {
    asked.delete(key);
    const to = wished[key];
    if (to !== undefined) await change(key, to);
    if (wished[key] !== to) return;
    const { [key]: _done, ...others } = wished;
    wished = others;
  });
};

/** The bag, for the new pages and for the bag itself. */
export const useCalmCart = (from: Book): Cart => {
  const now = useCart();
  const at = useSyncExternalStore(hear, () => turn, () => 0);
  useLayoutEffect(() => {
    shop = now;
    book = from;
  });
  const { items, pending, addError } = now;
  const { lines, keys } = useMemo(() => {
    const lines: Line[] = [];
    const keys = new Map<string, string>();
    const show = (key: string, piece: Piece, quantity: number) => {
      /* Two lines of one piece that differ in what is not said here. */
      let handle = piece.handle;
      while (keys.has(handle)) handle += "'";
      keys.set(handle, key);
      lines.push({ piece: handle === piece.handle ? piece : { ...piece, handle, of: piece.of ?? piece.handle }, quantity });
    };
    const on = new Set(coming.map((c) => c.key));
    /* What another page of the shop has just put in. */
    const late = pending && !on.has(cartKeyOf(pending)) ? pending : null;
    for (const item of items) {
      const key = cartKeyOf(item);
      if (on.has(key) || wished[key] === 0) continue;
      show(key, pieceOf(item, from), wished[key] ?? item.quantity + (late && cartKeyOf(late) === key ? late.quantity : 0));
    }
    const its = late ? cartKeyOf(late) : "";
    if (late && wished[its] !== 0 && !items.some((i) => cartKeyOf(i) === its)) show(its, pieceOf(late, from), wished[its] ?? late.quantity);
    coming.filter((c) => !c.off).forEach((c) => show(c.key, c.piece, c.quantity));
    return { lines, keys };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `at` stands for what is coming and wished
  }, [items, pending, from, at]);
  return useMemo<Cart>(
    () => ({
      lines,
      error: [...new Set([...refused, ...(addError ? [addError] : [])])].join(" ") || null,
      add: (pieces, quantity = 1) => {
        refused = [];
        pieces.forEach((p) => put(p, quantity));
        tell();
      },
      set: (handle, quantity) => {
        const key = keys.get(handle);
        if (key) wish(key, quantity);
        tell();
      },
      remove: (handle) => {
        const key = keys.get(handle);
        const item = items.find((i) => cartKeyOf(i) === key);
        if (item) {
          const { quantity: _quantity, lineId: _lineId, ...as } = item;
          taken.set(handle, as);
        }
        if (key) wish(key, 0);
        tell();
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `at` stands for what was refused, too
    [lines, keys, items, addError, at],
  );
};
