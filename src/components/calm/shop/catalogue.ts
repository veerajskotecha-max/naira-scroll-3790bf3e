import { useMemo } from "react";
import raw from "@/data/calm/index.json?raw";
import type { JewelPiece } from "@/data/jewellery";
import { useLiveJewellery } from "@/hooks/useLiveJewellery";
import { cardCover } from "@/lib/cardCover";
import { savedShopJson } from "@/lib/savedShop";
import { SHOP_WORDS } from "@/lib/shopFilters";
import { shopifyImage } from "@/lib/shopifyImage";
import { toneKeys } from "@/lib/tone";
import { KINDS, type Card, type Kind, type Word } from "../All";
import type { Kin } from "../goes";
import type { Choice, Lay, Offer, Option, Piece, Place, Whole } from "../types";

/*
  What the shop shows and what it says of it.

  The photographs, their measures and the words of every piece were prepared
  beforehand (data/calm); what it costs, what it cost before, and what of it
  can be had is always Shopify's word. Until Shopify has answered a page stands
  on what was on sale when it was saved, so nothing on it changes under the
  shopper's eyes.
*/
type Small = Omit<Whole, "src">;
type LightOption = Omit<Option, "whole" | "her"> & { whole?: Small; her?: Partial<NonNullable<Option["her"]>> };
type LightChoice = { name: Choice["name"]; of: LightOption[] };
/** A piece as every list needs it; the rest of it comes with its own page (./files). */
export type Light = Omit<Piece, "key" | "her" | "whole" | "small" | "choice" | "variantId" | "offers"> & {
  key?: string;
  /** Its name in Shopify when this was prepared, where that is written otherwise. */
  title?: string;
  kind: Kind;
  /** The number of its variant, or of the first one. */
  id: number;
  her: Partial<Piece["her"]>;
  whole: Small;
  small?: Small;
  choice?: LightChoice[];
  /** The number of every variant: "Silver / US 7". */
  ids?: Record<string, number>;
  /** The file its page is made from. */
  page: string;
};
type Index = {
  pieces: Light[];
  /** `each`: the colours of each one of them; `age`: its place among the newest. */
  cards: { key: string; name: string; kind: Kind; of: string[]; words: string[]; each: string[][]; age: number }[];
  words: Word[];
  marks: { key: string; say: string; mark: string }[];
  model: { photo: Lay; hand: Lay };
  /** The pieces whose photograph of her goes from edge to edge. */
  wide: string[];
  /** Which pieces the page of a kind opens on. */
  leads: Record<string, string[]>;
  made: string;
  press: string;
  chain: string;
};
export const index = JSON.parse(raw) as Index;
const light = new Map(index.pieces.map((p) => [p.handle, p]));
export const lightOf = (handle?: string) => light.get(handle ?? "");
const kinds = new Map(index.pieces.map((p) => [p.handle, p.kind]));

/** What a saved page says of itself, read before the app takes the page over. */
export const readSaved = <T,>(id: string): T | null => {
  try {
    return typeof document === "undefined" ? null : (JSON.parse(document.getElementById(id)?.textContent || "null") as T | null);
  } catch {
    return null;
  }
};
export const savedText = (what: unknown) => JSON.stringify(what).replace(/</g, "\\u003c");

/* What Shopify says of a piece. `of`: every variant, its number, what it costs, what it cost, and whether it can be had. */
type Variant = [key: string, id: number, price: number, was: number, there: number];
type State = { name?: string; price: number; was?: number; out?: 1; pre?: 1; id: number; choice?: [Choice["name"], string[]][]; of?: Variant[] };

const GID = "gid://shopify/ProductVariant/";
const number = (gid: string) => Number(gid.split("/").pop());
const higher = (was: number | null | undefined, price: number) => (was && was > price ? was : undefined);
const clean = (s: State): State => JSON.parse(JSON.stringify(s)) as State;

/** As it was on sale when this was prepared. */
const before = (p: Light): State =>
  clean({
    price: p.price,
    was: p.was ?? undefined,
    out: p.out ? 1 : undefined,
    pre: p.pre ? 1 : undefined,
    id: p.id,
    choice: p.choice?.map((c) => [c.name, c.of.map((o) => o.say)]),
    of: p.ids && Object.entries(p.ids).map(([key, id]): Variant => [key, id, p.price, p.was ?? 0, Number(!!p.ok?.includes(key))]),
  });

const nameOf = (name: string): Choice["name"] => (/size/i.test(name) ? "Size" : /metal|finish|plating/i.test(name) ? "Metal" : "Colour");
/* The shop's ring sizes are American: "7" is "US 7". */
const sayOf = (name: Choice["name"], value: string) => (name === "Size" && /^\d/.test(value) ? `US ${value}` : value);

/** As it is on sale now. */
const now = (live: JewelPiece, p?: Light): State => {
  const options = live.variants?.length ? (live.options ?? []).filter((o) => o.values.length > 1) : [];
  const names = options.map((o, i) => {
    const own = p?.choice?.[i]?.name;
    const said = nameOf(o.name);
    return own && (own === "Size") === (said === "Size") ? own : said;
  });
  return clean({
    name: p && live.name !== (p.title ?? p.name) ? live.name : undefined,
    price: live.price,
    was: higher(live.compareAtPrice, live.price),
    out: live.availableForSale ? undefined : 1,
    pre: live.availableForSale && live.tags?.some((t) => t.trim().toLowerCase() === "pre-order") ? 1 : undefined,
    id: number(live.variantId),
    choice: options.length ? options.map((o, i) => [names[i], o.values.map((v) => sayOf(names[i], v))]) : undefined,
    of: options.length ? live.variants!.map((v): Variant => [options.map((o, i) => sayOf(names[i], v.options[o.name])).join(" / "), number(v.id), v.price, higher(v.compareAtPrice, v.price) ?? 0, Number(v.availableForSale)]) : undefined,
  });
};

/* What there is to choose: in the order it was prepared in, with its photographs; what has come since stands behind that. */
const choiceOf = (own: LightChoice[] | undefined, { choice, of = [] }: State): Choice[] | undefined =>
  choice?.map(([name, says], i) => {
    const mine = own?.[i]?.name === name ? own[i] : own?.find((c) => c.name === name);
    const known = (mine?.of ?? []).filter((o) => says.includes(o.say));
    const all: LightOption[] = [...known, ...says.filter((say) => !known.some((o) => o.say === say)).map((say) => ({ say }))];
    return {
      name,
      of: all.map(({ out: _out, whole, ...o }) => ({
        ...o,
        ...(whole && { whole: { src: whole.thumb, ...whole } }),
        ...(!of.some(([key, , , , there]) => there && key.split(" / ")[i] === o.say) && { out: true }),
      })) as Option[],
    };
  });

/* A colour that came into the shop after its piece was prepared: there is no photograph of it here. */
const strange = (p: Light, { choice }: State) => !!choice?.some(([name, says], i) => name !== "Size" && says.some((say) => !(p.choice?.[i]?.name === name ? p.choice[i] : p.choice?.find((c) => c.name === name))?.of.some((o) => o.say === say)));

const build = (p: Light, state: State, page?: Partial<Piece>): Piece => {
  const { title: _title, kind: _kind, id: _id, ids: _ids, page: _page, ok: _ok, key, her, whole, small, choice, ...rest } = p;
  return {
    ...rest,
    ...page,
    key: key ?? p.handle,
    name: state.name ?? p.name,
    price: state.price,
    was: state.was,
    out: state.out && true,
    pre: state.pre && true,
    bare: strange(p, state) || undefined,
    variantId: GID + state.id,
    her: page?.her ?? her,
    whole: page?.whole ?? { src: whole.thumb, ...whole },
    small: small && { src: small.thumb, ...small },
    choice: choiceOf((page?.choice as LightChoice[] | undefined) ?? choice, state),
    ok: state.of?.filter(([, , , , there]) => there).map(([key]) => key),
    offers: state.of && Object.fromEntries(state.of.map(([key, id, price, was]): [string, Offer] => [key, { id: GID + id, price, was: was || undefined }])),
  } as Piece;
};

/* One and the same piece for as long as nothing about it changes. */
const made = new Map<string, { said: string; page?: Partial<Piece>; piece: Piece }>();
const pieceOf = (p: Light, state: State, page?: Partial<Piece>): Piece => {
  const at = page ? `${p.handle} page` : p.handle;
  const said = JSON.stringify(state);
  const was = made.get(at);
  if (was?.said === said && was.page === page) return was.piece;
  const piece = build(p, state, page);
  made.set(at, { said, page, piece });
  return piece;
};

/* A piece that came into the shop after this was prepared: its photograph, its name, its price and what there is to choose, as Shopify has them. Its page is the shop's former one. */
const PLACE: Record<string, Place> = { Earrings: "ear", Necklaces: "neck", Bracelets: "hand", Rings: "ring" };
const bareOf = (live: JewelPiece): Piece => {
  const state = now(live);
  const photo = `${shopifyImage(cardCover(live), 720)}#1.25`;
  const said = JSON.stringify([state, photo, live.name]);
  const was = made.get(live.handle);
  if (was?.said === said) return was.piece;
  const piece = {
    handle: live.handle,
    key: live.handle,
    name: live.name,
    place: PLACE[live.category] ?? "neck",
    price: state.price,
    was: state.was,
    out: state.out && true,
    pre: state.pre && true,
    variantId: live.variantId,
    her: { on: "", ar: 1.25, fx: 0.5, fy: 0.5 },
    whole: { src: photo, thumb: photo, ar: 1.25 },
    tile: { piece: photo },
    choice: choiceOf(undefined, state),
    ok: state.of?.filter(([, , , , there]) => there).map(([key]) => key),
    offers: state.of && Object.fromEntries(state.of.map(([key, id, price, was]): [string, Offer] => [key, { id: GID + id, price, was: was || undefined }])),
    bare: true,
  } as Piece;
  made.set(live.handle, { said, piece });
  return piece;
};

/* What the page she landed on was saved with, where that is not what was prepared: other prices, what has sold out since, what is new. */
type Saved = { states: Record<string, State>; gone: string[]; more: JewelPiece[] };
const SAVED = "nf-calm";
const saved = readSaved<Saved>(SAVED);
const first = new Map(index.pieces.map((p) => [p.handle, saved?.states[p.handle] ?? before(p)]));

/** What belongs to one page: all there is to know of its pieces, and what goes with them. */
export type PageFile = { pieces: Record<string, Partial<Piece>>; kin: Kin };

export type Book = {
  /** Shopify has answered. */
  live: boolean;
  /** Every piece of the shop. */
  all: Piece[];
  find: (handle: string) => Piece | undefined;
  /** The shop's cards, best sellers first, what is sold out last. */
  cards: Card[];
  words: Word[];
  /** Best sellers that can be put into the bag with one tap. */
  best: Piece[];
  /** What Shopify says of a piece, once it has answered. */
  said: (handle: string) => JewelPiece | undefined;
  kindOf: (handle: string) => Kind;
};

const priced = (price: number) => (price < 1000 ? "p1" : price <= 1500 ? "p2" : "p3");
const NEW_AFTER = 8; // so many cards stand before the first new one

const write = (jewellery: JewelPiece[] | null, file: PageFile | null): Book => {
  const lives = jewellery && new Map(jewellery.map((p) => [p.handle, p]));
  const by = new Map<string, Piece>();
  for (const p of index.pieces) {
    const live = lives?.get(p.handle);
    if (lives ? !live : saved?.gone.includes(p.handle)) continue; // it is not in the shop any more
    by.set(p.handle, pieceOf(p, live ? now(live, p) : first.get(p.handle)!, file?.pieces[p.handle]));
  }
  const cards: Card[] = index.cards.flatMap((c) => {
    const at = c.of.map((h, i) => [by.get(h), c.each[i]] as const).filter((x): x is readonly [Piece, string[]] => !!x[0]);
    if (!at.length) return [];
    const of = at.map(([p]) => p);
    const words = [...c.words.filter((w) => !/^p\d$/.test(w)), ...new Set(of.map((p) => priced(p.price)))];
    return [{ ...c, name: c.of.length > 1 ? c.name : of[0].name, of, words, each: at.map(([, e]) => e), tones: [...new Set(at.flatMap(([, e]) => e))] }];
  });
  /* The newest are the last in Shopify's list. */
  const more = (jewellery ? jewellery.filter((p) => !light.has(p.handle)) : saved?.more ?? []).map((live, i): Card => {
    const piece = bareOf(live);
    by.set(piece.handle, piece);
    const tones = toneKeys(live) as string[];
    return { key: piece.handle, name: piece.name, kind: live.category, of: [piece], words: [...SHOP_WORDS.filter((w) => w.fits(live)).map((w) => w.key), priced(piece.price)], tones, each: [tones], age: -i - 1 };
  });
  cards.splice(NEW_AFTER, 0, ...more.reverse());
  const there = cards.filter((c) => c.of.some((p) => !p.out));
  const ordered = [...there, ...cards.filter((c) => !there.includes(c))];
  const kind = new Map(more.map((c) => [c.key, c.kind as Kind]));
  return {
    live: !!lives,
    all: [...by.values()],
    find: (handle) => by.get(handle),
    cards: ordered,
    words: index.words,
    best: ordered.map((c) => c.of[0]).filter((p) => !p.out && !p.pre && !p.choice && !p.bare),
    said: (handle) => lives?.get(handle),
    kindOf: (handle) => kinds.get(handle) ?? kind.get(handle) ?? KINDS[0],
  };
};
/* The page and the bag over it read the same one. */
let written: { jewellery: JewelPiece[] | null; file: PageFile | null; book: Book }[] = [];
export const bookOf = (jewellery: JewelPiece[] | null, file: PageFile | null = null): Book => {
  const was = written.find((w) => w.jewellery === jewellery && w.file === file);
  if (was) return was.book;
  const book = write(jewellery, file);
  written = [{ jewellery, file, book }, ...written].slice(0, 4);
  return book;
};
export const useBook = (file: PageFile | null = null): Book => {
  const { jewellery, isLive } = useLiveJewellery();
  const lives = isLive ? jewellery : null;
  return useMemo(() => bookOf(lives, file), [lives, file]);
};

/** The cards of a kind, or all of them: a kind opens on the pieces the shop has chosen for it. */
export const cardsOf = (book: Book, kind: Kind): Card[] => {
  const led = index.leads[kind];
  if (!led) return book.cards;
  const place = (c: Card) => {
    const at = c.of.map((p) => led.indexOf(p.handle)).filter((i) => i >= 0);
    return at.length && c.of.some((p) => !p.out) ? Math.min(...at) : led.length;
  };
  return book.cards.map((c) => [c, place(c)] as const).sort((a, b) => a[1] - b[1]).map(([c]) => c);
};

/** What a page is saved with, for the app to open on: all that is not as it was prepared. */
export const savedBook = (jewellery: JewelPiece[]): string => {
  const lives = new Map(jewellery.map((p) => [p.handle, p]));
  const states: Record<string, State> = {};
  for (const p of index.pieces) {
    const live = lives.get(p.handle);
    const state = live && now(live, p);
    if (state && JSON.stringify(state) !== JSON.stringify(before(p))) states[p.handle] = state;
  }
  const fresh = jewellery.filter((p) => !light.has(p.handle));
  /* Without the words only its own page says. */
  const more = fresh.length ? (JSON.parse(savedShopJson({ page: "", total: 0, cards: fresh.map((piece) => ({ piece })) })) as { cards: { piece: JewelPiece }[] }).cards.map((c) => c.piece) : [];
  return savedText({ states, gone: index.pieces.filter((p) => !lives.has(p.handle)).map((p) => p.handle), more } satisfies Saved);
};
export const SAVED_ID = SAVED;
