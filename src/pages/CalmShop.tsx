import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useLocation, useParams, useSearchParams } from "react-router-dom";
import { KINDS, type Card, type Kind, type View } from "@/components/calm/All";
import { listOf } from "@/components/calm/bits";
import Shop from "@/components/calm/Shop";
import type { Piece } from "@/components/calm/types";
import { cardsOf, index, SAVED_ID, savedBook, useBook } from "@/components/calm/shop/catalogue";
import { useCalmCart } from "@/components/calm/shop/cart";
import Reads from "@/components/calm/shop/Reads";
import { useFrame } from "@/components/calm/shop/useFrame";
import { nameOf, paramsOf, viewOf } from "@/components/calm/shop/view";
import PageSEO, { breadcrumbLd, faqLd } from "@/components/PageSEO";
import landings from "@/data/calm/landings.json";
import { hubFaqs } from "@/data/hubFaqs";
import { jewellery as staticJewellery, type JewelPiece } from "@/data/jewellery";
import { allLandings, categoryBySlug, SITE_URL, type CategoryLanding } from "@/data/seoContent";
import { useLiveJewellery } from "@/hooks/useLiveJewellery";
import { colourCards } from "@/lib/colourCards";
import { collectionPieces, stockedLandings } from "@/lib/jewelleryCollections";
import { useUnready } from "@/components/calm/shop/Saved";
import { captured } from "@/lib/newLook";
import { reportShopperPerformance } from "@/lib/shopperPerformance";

/*
  Shop All and every collection of it, in the new look (components/calm). One
  and the same page for all of them, so going from the rings to the earrings
  changes the pieces and nothing round them. What it is narrowed down to
  stands in the address (components/calm/shop/view).
*/
let worn = false; // the photographs of her instead of the pieces: kept while the shop is open

const HOME = { name: "Home", url: `${SITE_URL}/` };
const HUB = { name: "Jewellery", url: `${SITE_URL}/jewellery` };
const itemList = (pieces: JewelPiece[]) => ({
  "@type": "ItemList",
  numberOfItems: pieces.length,
  itemListElement: pieces.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/jewellery/${p.handle}` })),
});

/* Before Shopify has answered: as it was when this was prepared. */
const prepared = (slug: string): Set<string> | null => {
  const at = (landings as Record<string, number[]>)[slug];
  return at ? new Set(at.map((i) => index.pieces[i].handle)) : null;
};
/* A collection of one metal: what comes in several stands there in that one. */
const METAL: Record<string, RegExp> = { "gold-plated-jewellery": /gold/i, "18k-gold-plated-jewellery": /gold/i, "rose-gold-jewellery": /rose[- ]?gold/i };
/* Of every card only what belongs here. */
const only = (cards: Card[], there: Set<string>, metal?: RegExp): Card[] =>
  cards.flatMap((c) => {
    const at = c.of.map((p, i) => [p, c.each[i]] as const).filter(([p]) => there.has(p.handle));
    if (metal && at.length && c.of.some((p) => p.choice)) c = { ...c, metal };
    return at.length === c.of.length ? [c] : at.length ? [{ ...c, of: at.map(([p]) => p), each: at.map(([, e]) => e), tones: [...new Set(at.flatMap(([, e]) => e))] }] : [];
  });

const List = ({ landing }: { landing?: CategoryLanding }) => {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const { jewellery, isLive } = useLiveJewellery();
  const book = useBook();
  const cart = useCalmCart(book);

  const [on, setOn] = useState(worn);
  const was = useRef<View>();
  const view = useMemo(() => viewOf(params, on, was.current), [params, on]);
  was.current = view;
  const onView = useCallback(
    (next: View) => {
      worn = next.on;
      setOn(next.on);
      const to = paramsOf(next, params);
      if (String(to) !== String(params)) setParams(to, { replace: true, state });
    },
    [params, setParams, state],
  );

  const asked = params.get("category")?.toLowerCase();
  const kind: Kind = KINDS.find((k) => (landing ? listOf(k) === `/jewellery/collections/${landing.slug}` : k.toLowerCase() === asked)) ?? "All";
  /* A collection that is not simply a kind of pieces: only its own, under its own name. */
  const own = landing && kind === "All" ? landing : undefined;
  const members = useMemo(() => (landing && isLive ? collectionPieces(colourCards(jewellery), landing) : null), [landing, isLive, jewellery]);
  const cards = useMemo(() => {
    const all = cardsOf(book, own?.category ?? kind);
    const there = own && (members ? new Set(members.map((p) => p.handle)) : prepared(own.slug));
    return there ? only(all, there, METAL[own!.slug]) : all;
  }, [book, own, kind, members]);
  const wide = useMemo(() => index.wide.map(book.find).filter((p): p is Piece => !!p), [book]);

  const frame = useFrame({ book, now: own ? undefined : kind, name: nameOf(kind, view, own && (own.crumb ?? own.category ?? own.h1)), view });
  const { open } = frame;
  const onOpen = useCallback((p: Piece) => open(p), [open]);

  const empty = !!members && members.length === 0;
  const unready = useUnready(isLive);
  const others = useMemo(() => (isLive ? stockedLandings(jewellery, allLandings) : allLandings).filter((l) => l.slug !== landing?.slug), [isLive, jewellery, landing]);
  return (
    <>
      <Head landing={landing} jewellery={jewellery} members={members} cards={cards} empty={empty} unready={unready} />
      <Shop
        cards={cards} words={index.words} marks={index.marks} wide={wide} kind={kind} title={own?.h1} view={view} cart={cart} asks={frame.asks} bag={frame.bag}
        onKind={frame.kind} onView={onView} onOpen={onOpen} onMenu={frame.onMenu} onFind={frame.onFind} onHome={frame.onHome} onBag={frame.onBag}
      >
        <Reads landing={empty ? undefined : landing} faqs={empty ? [] : landing?.faqs ?? hubFaqs} others={others} asks={frame.asks} />
      </Shop>
      {empty && <div data-empty-collection="" hidden />}
      {frame.menu}
      {captured() && isLive && <script type="application/json" id={SAVED_ID} dangerouslySetInnerHTML={{ __html: savedBook(jewellery) }} />}
    </>
  );
};

/* What search engines and shared links are told, word for word as before. */
const Head = ({ landing, jewellery, members, cards, empty, unready }: { landing?: CategoryLanding; jewellery: JewelPiece[]; members: JewelPiece[] | null; /** The order they stand in. */ cards: Card[]; empty: boolean; unready: boolean }) => {
  const order = useMemo(() => new Map(cards.flatMap((c) => c.of).map((p, i) => [p.handle, i])), [cards]);
  if (!landing)
    return (
      <PageSEO
        title="Demi-Fine Jewellery Online India, Anti-Tarnish 18K Gold Finish"
        description="Shop demi-fine jewellery by Naira Flore: brilliant-cut zircone rings, earrings, bracelets and necklaces in an anti-tarnish 18K gold finish over a nickel-free base. Hand-set and hand-finished at our atelier."
        canonical={HUB.url}
        image={staticJewellery[0]?.image}
        noindex={unready}
        jsonLd={[
          breadcrumbLd([HOME, HUB]),
          faqLd(hubFaqs),
          { "@context": "https://schema.org", "@type": "CollectionPage", name: "Demi-Fine Jewellery, Naira Petite", url: HUB.url, mainEntity: itemList(jewellery) },
        ]}
      />
    );
  const url = `${SITE_URL}/jewellery/collections/${landing.slug}`;
  const at = (p: JewelPiece) => order.get(p.handle) ?? order.size;
  const pieces = [...(members ?? collectionPieces(colourCards(jewellery), landing))].sort((a, b) => at(a) - at(b));
  const products = pieces.filter((p, i) => pieces.findIndex((q) => q.handle === p.handle) === i);
  return (
    <PageSEO
      title={landing.metaTitle}
      description={empty ? `Nothing in ${landing.h1} right now. Browse the full Naira Petite demi-fine jewellery collection.` : landing.metaDescription}
      canonical={landing.canonicalSlug ? `${SITE_URL}/jewellery/collections/${landing.canonicalSlug}` : url}
      image={pieces[0]?.image}
      noindex={empty || unready}
      jsonLd={[
        breadcrumbLd([HOME, HUB, { name: landing.crumb ?? landing.category ?? "Collection", url }]),
        ...(empty ? [] : [faqLd(landing.faqs), { "@context": "https://schema.org", "@type": "CollectionPage", name: landing.h1, description: landing.metaDescription, url, mainEntity: itemList(products) }]),
      ]}
    />
  );
};

const Unknown = () => {
  useEffect(() => reportShopperPerformance("unknown_page"), []);
  return <Navigate to="/jewellery" replace />;
};

const CalmShop = () => {
  const { slug } = useParams();
  const landing = categoryBySlug(slug);
  return slug && !landing ? <Unknown /> : <List landing={landing} />;
};

export default CalmShop;
