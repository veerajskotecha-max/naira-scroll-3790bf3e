import { useEffect, useMemo, useRef, useState } from "react";
import { orderForShop, placeSoldOut, bestsellerHandles, SALES_SCORES } from "@/lib/shopOrder";
import { leadsFor, MOST_LOVED } from "@/data/shopLeads";
import { usePieceVisits } from "@/hooks/usePieceVisits";
import Footer from "@/components/Footer";
import PageSEO from "@/components/PageSEO";
import JewelCard from "@/components/jewellery/JewelCard";
import RingAtelierBackdrop from "@/components/jewellery/RingAtelierBackdrop";
import JewelleryCategories from "@/components/jewellery/JewelleryCategories";
import JewelFilterBar, {
  applyJewelFilters,
  emptyFilters,
  SORT_OPTIONS,
  PRICE_BANDS,
  parsePriceBound,
  type PriceBand,
  type JewelFilters,
} from "@/components/jewellery/JewelFilterBar";
import { jewellery as staticJewellery, type JewelCategory } from "@/data/jewellery";
import { useLiveJewellery } from "@/hooks/useLiveJewellery";
import { allLandings as categoryLandings, SITE_URL } from "@/data/seoContent";
import { breadcrumbLd, faqLd } from "@/components/PageSEO";
import { Link, useLocation, useNavigationType, useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import { shopifyImage } from "@/lib/shopifyImage";
import { cardCover } from "@/lib/cardCover";
import { cardKey, colourCards } from "@/lib/colourCards";
import { returnVisibleCount } from "@/lib/listingReturn";
import { stockedLandings } from "@/lib/jewelleryCollections";
import { cleanTag } from "@/lib/shopFilters";
import { isSerif, useLook } from "@/lib/look";
import OfferKey from "@/components/look/OfferKey";
import OfferDock from "@/components/look/OfferDock";
import SavedShopData from "@/components/look/SavedShopData";
import TabBar from "@/components/look/TabBar";
import ToneRail from "@/components/look/ToneRail";
import Gem from "@/components/look/Gem";
import { tonePhoto } from "@/lib/stonePhoto";
import { LOOK_GRID, LOOK_WRAP } from "@/components/look/lookClasses";
import { TONES, isToneKey, materialOf, toneCounts, toneKeys, toneVars, type ToneKey } from "@/lib/tone";
import { readSavedShop } from "@/lib/savedShop";
import { useScrollAway } from "@/components/look/useScrollAway";
import { useStill } from "@/lib/showMotion";


const hubFaqs = [
  {
    q: "What is demi-fine jewellery?",
    a: "Demi-fine jewellery sits between costume and solid gold: real construction, prong-set stones, soldered joins, a thick 18K gold or rhodium finish over a hypoallergenic base, with lab-grown zircone in place of diamonds.",
  },
  {
    q: "Does Naira Flore jewellery tarnish?",
    a: "Every piece is anti-tarnish sealed over an 18K gold or rhodium finish and built on a nickel-free base, so it will not green or dull under everyday wear in Indian humidity.",
  },
  {
    q: "Is the jewellery waterproof?",
    a: "It is waterproof-sealed for incidental contact such as rain or washing hands. Remove pieces before swimming, as chlorine and salt water degrade any plated finish over time.",
  },
  {
    q: "What ring sizes do you make?",
    a: "We make US 5, US 6 and US 7. US 6 is in stock and ships now; US 5 and US 7 are available on pre-order with delivery in 45 days. Message the atelier on WhatsApp if you are between sizes.",
  },
];

/* NOTE, deliberate: --font-cormorant is defined nowhere, so the velista
   declaration is invalid at computed-value time and these headings inherit
   the app sans. That inherited look is the approved pixel output; do NOT
   swap it to var(--nf-font-display) without a reviewed visual pass.
   See docs/design-tokens.md, "The display-font landmine". */
const velista = { fontFamily: "var(--font-cormorant), 'Velista', Georgia, serif" } as const;
const editorial = { fontFamily: "var(--nf-font-editorial)" } as const;
const jost = { fontFamily: "var(--nf-font-label)" } as const;

const filters: Array<"All" | JewelCategory> = ["All", "Rings", "Bracelets", "Earrings", "Necklaces"];

/* The Featured sort opens on each tab's chosen leads (data/shopLeads), then
   follows what sells. An explicit sort chosen by the shopper always wins.
   The "Most loved" rail is pinned to exactly three pieces (MOST_LOVED), so
   the row never drifts. Like every card while browsing, each shows the
   piece alone (see cardCover); the styled and on-model shots live on the
   product page. */

/* One-tap budget chips beside the category tabs. */
const bandKey = (f: JewelFilters) =>
  PRICE_BANDS.find((b) => (b.min ?? null) === (f.minPrice ?? null) && (b.max ?? null) === (f.maxPrice ?? null))?.key ?? null;

/* The grid opens with one screen-and-a-bit of pieces; the rest load on tap.
   Rendering all 57 tiles up front pulled megabytes of images nobody scrolled to. */
const PAGE_SIZE = 30;

/* What is chosen on the page, in one line. With nothing chosen it is every
   piece in the shop's own order, which is how the page is saved. */
const signature = (category: string, filters: JewelFilters, tone: ToneKey | null) => `${category}|${JSON.stringify(filters)}|${tone ?? ""}`;
const NOTHING_CHOSEN = signature("All", emptyFilters, null);

const Jewellery = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigationType = useNavigationType();
  const paramCategory = searchParams.get("category");
  const initialCategory = (filters.find((f) => f.toLowerCase() === (paramCategory ?? "").toLowerCase()) ?? "All") as
    | "All"
    | JewelCategory;
  const [active, setActive] = useState<"All" | JewelCategory>(initialCategory);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const look = useLook();
  const lookWrap = look === "now" ? "" : LOOK_WRAP[look];
  const lookTabOn = "after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-nf-ink";
  /* Look "c": the category row leaves going down, returns going up. */
  const rowAway = useScrollAway(look === "c");
  const still = useStill();
  const didScrollToGrid = useRef(false);

  /* Deep links such as /jewellery?category=Rings (the home category cards)
     preselect the filter and drop the shopper straight onto the grid.
     On a back navigation we leave the scroll alone so the shopper returns
     to the exact card they opened. */
  useEffect(() => {
    const match = filters.find((f) => f.toLowerCase() === (paramCategory ?? "").toLowerCase());
    /* A link without a category is the whole shop: the menu's Shop All, opened
       from Rings, kept showing only rings. */
    const next = (match ?? "All") as "All" | JewelCategory;
    if (next !== active) setActive(next);
    /* Each category opened from the menu lands on its grid, not only the first. */
    if (navigationType !== "POP" && match && match !== "All" && (!didScrollToGrid.current || navigationType === "PUSH")) {
      didScrollToGrid.current = true;
      window.setTimeout(() => gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 260);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramCategory]);

  const selectCategory = (next: "All" | JewelCategory) => {
    setActive(next);
    const params = new URLSearchParams(searchParams);
    if (next === "All") params.delete("category");
    else params.set("category", next);
    setSearchParams(params, { replace: true });
  };
  const { jewellery, isLive, isLoading } = useLiveJewellery();
  /* A collection with nothing in it is not offered (see stockedLandings),
     judged once Shopify answers: the bundled first paint knows 21 pieces. */
  const collectionLinks = useMemo(
    () => (isLive ? stockedLandings(jewellery, categoryLandings) : categoryLandings),
    [isLive, jewellery]
  );

  /* Sort + filters live in the URL so a filtered edit is shareable, and are
     written with replace so the grid never jumps back to the top. */
  const activeFilters: JewelFilters = useMemo(() => {
    const sortParam = searchParams.get("sort");
    const max = searchParams.get("under");
    const min = searchParams.get("over");
    return {
      sort: (SORT_OPTIONS.find((o) => o.key === sortParam)?.key ?? "featured") as JewelFilters["sort"],
      maxPrice: parsePriceBound(max),
      minPrice: parsePriceBound(min),
      inStockOnly: searchParams.get("stock") === "in",
      tag: cleanTag(searchParams.get("tag")),
    };
  }, [searchParams]);

  const setFilters = (next: JewelFilters) => {
    const params = new URLSearchParams(searchParams);
    if (next.sort === "featured") params.delete("sort");
    else params.set("sort", next.sort);
    if (next.maxPrice == null) params.delete("under");
    else params.set("under", String(next.maxPrice));
    if (next.minPrice == null) params.delete("over");
    else params.set("over", String(next.minPrice));
    if (next.inStockOnly) params.set("stock", "in");
    else params.delete("stock");
    if (next.tag) params.set("tag", next.tag);
    else params.delete("tag");
    setSearchParams(params, { replace: true });
  };

  /* One-tap price bands. A shopper arriving from an ad knows their budget
     long before they know a category. */
  const selectBand = (band: PriceBand) => {
    const current = bandKey(activeFilters);
    setFilters({
      ...activeFilters,
      minPrice: current === band.key ? null : band.min,
      maxPrice: current === band.key ? null : band.max,
    });
  };

  /* Each metal or stone of a piece is its own card (see colourCards). The
     "Showpiece" look keeps a piece's colours on one card, as gems to tap
     (look/ShowCard), so there the pieces are not split. */
  const inCategory = useMemo(() => {
    const shown = active === "All" ? jewellery : jewellery.filter((p) => p.category === active);
    return look === "c" ? shown : colourCards(shown);
  }, [active, jewellery, look]);

  /* Look "c": the colour being shopped (look/ToneRail), kept in
     the link like every other filter. */
  const toneParam = searchParams.get("tone");
  const tone: ToneKey | null = look === "c" && isToneKey(toneParam) ? toneParam : null;
  const selectTone = (next: ToneKey | null) => {
    const params = new URLSearchParams(searchParams);
    if (next) params.set("tone", next);
    else params.delete("tone");
    setSearchParams(params, { replace: true });
  };
  const inTone = useMemo(() => (tone ? inCategory.filter((p) => toneKeys(p).includes(tone)) : inCategory), [inCategory, tone]);
  const visits = usePieceVisits();
  /* The Bestseller badge marks what sold most (data/salesRank), not what was viewed most. */
  /* Look "c": the three that sold most, so the plate marks a few
     cards, not most of the first screen. */
  const popularHandles = useMemo(() => bestsellerHandles(jewellery, SALES_SCORES, look === "c" ? 3 : undefined), [jewellery, look]);
  /* The page a shopper lands on opens on the cards and counts it was saved
     with, until Shopify answers (lib/savedShop). */
  const { key: entryKey, pathname } = useLocation();
  const filterSig = signature(active, activeFilters, tone);
  const asSaved = look === "c" && filterSig === NOTHING_CHOSEN;
  const saved = !isLive && asSaved ? readSavedShop(pathname) : null;
  const pieces = useMemo(() => {
    if (saved) return saved.cards.map((card) => card.piece);
    const filtered = applyJewelFilters(inTone, activeFilters);
    if (activeFilters.sort !== "featured") return placeSoldOut(filtered);
    return orderForShop(filtered, leadsFor(active), visits);
  }, [saved, inTone, activeFilters, visits, active]);
  /* Said once it is known: the whole catalogue is here, or the page was saved
     with it. Before that the page has 21 bundled pieces. */
  const count = isLive ? new Set(pieces.map((p) => p.handle)).size : saved ? saved.total : null;
  const isBestseller = (handle: string) =>
    saved ? saved.cards.some((card) => card.bestseller && card.piece.handle === handle) : isLive && popularHandles.has(handle);

  /* Decorative backdrop on larger screens only. */
  const [showBackdrop, setShowBackdrop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const apply = () => setShowBackdrop(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  /* Paged grid. The count is remembered per history entry so Back from a
     product lands on the same expanded grid; resetting it on return shrank
     the page under the restored scroll and threw the shopper up or down. */
  const storeKey = `nf-jewel-shown:${entryKey}`;
  const [visibleCount, setVisibleCount] = useState(() => {
    let saved = 0;
    try { saved = Number(sessionStorage.getItem(storeKey)); } catch { /* private mode */ }
    return navigationType === "POP" && saved > PAGE_SIZE ? saved : PAGE_SIZE;
  });
  const lastSig = useRef(filterSig);
  useEffect(() => {
    if (lastSig.current === filterSig) return;
    lastSig.current = filterSig;
    setVisibleCount(PAGE_SIZE);
  }, [filterSig]);
  useEffect(() => {
    try { sessionStorage.setItem(storeKey, String(visibleCount)); } catch { /* private mode */ }
  }, [storeKey, visibleCount]);
  let returnHref: string | undefined;
  if (navigationType === "POP") {
    try { returnHref = JSON.parse(sessionStorage.getItem(`nf-scroll:${entryKey}`) ?? "null")?.card?.href; } catch { /* private mode */ }
  }
  const returningCount = returnVisibleCount(pieces, returnHref, visibleCount, PAGE_SIZE);
  useEffect(() => {
    if (returningCount > visibleCount) setVisibleCount(returningCount);
  }, [returningCount, visibleCount]);
  const visiblePieces = useMemo(() => pieces.slice(0, returningCount), [pieces, returningCount]);
  /* While Shopify has yet to answer, the rest of a saved page is still to come. */
  const unshown = (saved && isLoading ? saved.total : pieces.length) - visibleCount;

  /* Pinned trio, shown above the filters so the very first screen has a
     piece, a price and a way to buy. Sold-out pieces stay — the card
     carries its pre-order treatment — so the row never loses a hero. */
  const bestSellers = useMemo(
    () =>
      MOST_LOVED
        .map((handle) => jewellery.find((p) => p.handle === handle))
        .filter((p): p is (typeof jewellery)[number] => Boolean(p)),
    [jewellery]
  );

  return (
    <>
      <PageSEO
        title="Demi-Fine Jewellery Online India, Anti-Tarnish 18K Gold Finish"
        description="Shop demi-fine jewellery by Naira Flore: brilliant-cut zircone rings, earrings, bracelets and necklaces in an anti-tarnish 18K gold finish over a nickel-free base. Hand-set and hand-finished at our atelier."
        canonical={`${SITE_URL}/jewellery`}
        image={staticJewellery[0]?.image}
        jsonLd={[
          breadcrumbLd([
            { name: "Home", url: `${SITE_URL}/` },
            { name: "Jewellery", url: `${SITE_URL}/jewellery` },
          ]),
          faqLd(hubFaqs),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Demi-Fine Jewellery, Naira Petite",
            url: `${SITE_URL}/jewellery`,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: jewellery.length,
              itemListElement: jewellery.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: p.name,
                url: `${SITE_URL}/jewellery/${p.handle}`,
              })),
            },
          },
        ]}
      />
      {/* data-shop-page: the shop's look sets this page on white (look/white.css). */}
      <div data-shop-page className="relative bg-nf-ivory pt-[107px] text-nf-ink md:pt-[114px] lg:pt-[132px]" style={tone ? toneVars(TONES[tone]) : undefined}>
        {/* The page's one main landmark; the footer stays outside it. */}
        <main>
        {look === "now" ? (
        <>
        {/* hero block — pressed-flower wash, 3D drift, touch blooms (hero + heading only) */}
        <div className="relative overflow-hidden bg-[#FBF3EC]">
          {/* The drifting atelier backdrop is decorative; a phone spends its
              budget on packshots instead, so it mounts on larger screens only. */}
          {showBackdrop && (
            <div className="pointer-events-none absolute inset-0 z-0">
              <RingAtelierBackdrop variant="section" />
            </div>
          )}

          {/* indexable header — a div, not a header element: here that made a
              second banner landmark beside the site's own. */}
          <div className="relative z-10 mx-auto max-w-6xl px-4 pb-6 pt-6 sm:px-6 md:pt-10">
            <p className="text-[10px] tracking-nf-40 text-nf-gold-shadow" style={jost}>NAIRA PETITE</p>
            <h1 className="mt-3 text-[30px] leading-[1.05] md:text-[48px]" style={velista}>
              Demi-Fine Jewellery
            </h1>
            <p className="mt-3 max-w-xl text-[14px] leading-[1.8] text-nf-ink/60 md:text-[16px]" style={editorial}>
              Brilliant-cut zircone in an 18K gold finish.
            </p>
          </div>
        </div>

        {/* most-loved row: a piece, a price and a way in, on the first screen */}
        {bestSellers.length > 0 && (
          <section aria-label="Most loved pieces" className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
            <p className="text-[10px] tracking-nf-32 text-nf-gold-deep" style={jost}>MOST LOVED</p>
            {/* Keyed by its pieces: when the list changed under a snapping row
                (two pieces, then three), the browser kept the old first tile
                in place and the new first one opened half off screen. */}
            <div
              key={bestSellers.map((p) => p.handle).join("|")}
              className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto scrollbar-hide pb-1"
            >
              {bestSellers.map((p, i) => {
                const cover = cardCover(p);
                return (
                <Link
                  key={p.handle}
                  to={`/jewellery/${p.handle}`}
                  className="w-[112px] shrink-0 snap-start sm:w-[132px]"
                >
                  <div className="aspect-square w-full overflow-hidden bg-nf-ivory-deep">
                    <img
                      src={shopifyImage(cover, 240)}
                      srcSet={`${shopifyImage(cover, 160)} 160w, ${shopifyImage(cover, 240)} 240w, ${shopifyImage(cover, 320)} 320w`}
                      sizes="132px"
                      alt={p.name}
                      width={240}
                      height={240}
                      loading={i < 3 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  {/* Two lines, never cut mid-word: a shopper can't choose a
                      piece whose name they can't read. */}
                  <p className="mt-2 line-clamp-2 min-h-[2.4em] text-[13px] leading-[1.2] text-nf-ink" style={velista}>{p.name}</p>
                  <p className="mt-0.5 text-[10px] tracking-nf-18 text-nf-ink/65" style={jost}>{p.priceLabel}</p>
                </Link>
                );
              })}

            </div>
          </section>
        )}

        {/* filter */}
        <div ref={gridRef} className="sticky top-[107px] z-20 bg-nf-ivory py-4 md:top-[114px] md:py-5 lg:top-[132px]">

          <div className="mx-auto flex max-w-6xl flex-nowrap items-center gap-2 overflow-x-auto scrollbar-hide px-4 sm:justify-center sm:overflow-visible sm:px-6">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => selectCategory(f)}
                aria-pressed={active === f}
                className={`press-scale shrink-0 inline-flex items-center border px-4 min-h-[44px] text-[10px] tracking-nf-18 transition-colors duration-200 sm:px-5 sm:text-[11px] sm:tracking-nf-30 ${
                  active === f ? "border-nf-ink bg-nf-ink text-nf-ivory" : "border-nf-ink/25 text-nf-ink/70 hover:border-nf-ink/60"
                }`}
                style={jost}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>

          {/* budget chips */}
          <div className="mx-auto mt-2 flex max-w-6xl flex-nowrap items-center gap-2 overflow-x-auto scrollbar-hide px-4 sm:justify-center sm:overflow-visible sm:px-6">
            {PRICE_BANDS.map((b) => {
              const on = bandKey(activeFilters) === b.key;
              return (
                <button
                  key={b.key}
                  onClick={() => selectBand(b)}
                  aria-pressed={on}
                  className={`press-scale shrink-0 inline-flex items-center border px-3.5 min-h-[44px] text-[10px] tracking-nf-18 transition-colors duration-200 ${
                    on ? "border-nf-gold bg-nf-gold/15 text-nf-gold-shadow" : "border-nf-ink/20 text-nf-ink/65 hover:border-nf-ink/50"
                  }`}
                  style={jost}
                >
                  {b.label}
                </button>
              );
            })}
          </div>

          <p className="mx-auto mt-2 max-w-6xl px-4 text-center text-[10.5px] tracking-nf-18 text-nf-ink/55 sm:px-6" style={jost}>
            DELIVERY IN 3–5 WORKING DAYS · FREE INSURED SHIPPING · 7-DAY RETURNS
          </p>
        </div>

        {/* sort + filters */}
        <JewelFilterBar
          pieces={inTone}
          value={activeFilters}
          onChange={setFilters}
          counted={isLive}
        />
        </>
        ) : (
        <>
          {/* The page's head in the looks of lib/look.ts: the name, one line of
              what the pieces are and how they arrive, the categories as plain
              words, and the grid. The first row of photographs is on the first
              screen of a phone; in the former look it started 734px down. The
              "most loved" row is not repeated here: since the order follows
              sales, those pieces are the first cards. */}
          <div className={`${lookWrap} pt-4 md:pt-7 ${look === "c" ? "sp-head" : ""}`} data-still={still}>
            <div className="flex items-baseline justify-between gap-4">
              <h1
                className={isSerif(look) ? `text-[27px] font-medium md:text-[40px] ${look === "c" ? "leading-[30px] md:leading-[44px]" : "leading-[1.1]"}` : "text-[17px] font-medium leading-6 md:text-[20px]"}
                style={isSerif(look) ? editorial : jost}
              >
                Demi-Fine Jewellery
              </h1>
              <p className="shrink-0 text-[12px] leading-5 text-nf-ink/70" style={{ ...jost, fontVariantNumeric: "tabular-nums" }}>
                {count === null ? null : `${count} pieces`}
              </p>
            </div>
            {look === "c" ? (
              /* The two standing offers, each with the colour it keeps down the
                 page, as the one line under the name: the filter row then sits
                 directly on the grid. (Shipping and returns are said in the
                 strip above the header and on every piece's page.) */
              <OfferKey className="mt-1.5" />
            ) : (
              <p className="mt-1 max-w-xl text-[12.5px] leading-[18px] text-nf-ink/75" style={jost}>
                Brilliant-cut zircone in an 18K gold finish. Free insured shipping, delivery in 3–5 working days, 7-day returns.
              </p>
            )}
          </div>

          {/* Look "c": the colours the pieces come in, to shop by. */}
          {look === "c" && <ToneRail pieces={inCategory} value={tone} onChange={selectTone} counted={isLive} saved={saved?.tones} className={`${lookWrap} mt-1`} />}

          <div
            ref={gridRef}
            data-away={rowAway ? "" : undefined}
            className={`sticky top-[107px] z-20 mt-2.5 border-b border-nf-ink/10 bg-nf-ivory md:top-[114px] lg:top-[132px] ${look === "c" ? "sp-sticky" : ""}`}
          >
            <div className={`${lookWrap} flex items-stretch gap-5 overflow-x-auto scrollbar-hide ${look === "c" ? "sp-tabs" : ""}`}>
              {/* The colour being shopped stays in reach once the rail has scrolled away. */}
              {tone && (
                <button
                  onClick={() => selectTone(null)}
                  aria-label={`${TONES[tone].label}: show every colour`}
                  className="sp-tone-on min-h-[44px] shrink-0 text-[13px] font-medium text-nf-ink"
                  style={jost}
                >
                  <Gem kind={materialOf(tone)} fill={TONES[tone].fill} photo={tonePhoto(tone)} size={18} />
                  {TONES[tone].label}
                  <X aria-hidden="true" size={13} strokeWidth={1.8} className="text-nf-ink/60" />
                </button>
              )}
              {tone && <span aria-hidden="true" className="my-3.5 w-px shrink-0 bg-nf-ink/15" />}
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => selectCategory(f)}
                  aria-pressed={active === f}
                  data-tab-on={look === "c" && active === f ? "" : undefined}
                  className={`relative inline-flex min-h-[44px] shrink-0 items-center text-[13px] transition-colors duration-200 ${
                    active === f ? `font-medium text-nf-ink ${look === "c" ? "" : lookTabOn}` : "text-nf-ink/70 hover:text-nf-ink"
                  }`}
                  style={jost}
                >
                  {f}
                </button>
              ))}
              <span aria-hidden="true" className="my-3.5 w-px shrink-0 bg-nf-ink/15" />
              {PRICE_BANDS.map((b) => {
                const on = bandKey(activeFilters) === b.key;
                return (
                  <button
                    key={b.key}
                    onClick={() => selectBand(b)}
                    aria-pressed={on}
                    className={`relative inline-flex min-h-[44px] shrink-0 items-center text-[13px] transition-colors duration-200 ${
                      on ? `font-medium text-nf-ink ${lookTabOn}` : "text-nf-ink/70 hover:text-nf-ink"
                    }`}
                    style={{ ...jost, fontVariantNumeric: "tabular-nums" }}
                  >
                    {b.label.replace("UNDER", "Under")}
                  </button>
                );
              })}
              {look === "c" && <TabBar watch={`${active}|${tone ?? ""}`} />}
            </div>
          </div>

          <JewelFilterBar pieces={inTone} value={activeFilters} onChange={setFilters} quiet={lookWrap} counted={isLive} />
          {look !== "c" && <OfferKey className={`${lookWrap} pb-3`} />}
        </>
        )}





        {/* The cards are h3s: name their level-2 section, for screen readers only. */}
        <h2 className="sr-only">{active === "All" ? "All pieces" : active}</h2>

        {/* grid */}
        {pieces.length === 0 ? (
          <div className="mx-auto flex max-w-6xl flex-col items-center px-6 pb-24 pt-16 text-center">
            <h2 className="text-[26px] leading-[1.15] md:text-[32px]" style={velista}>
              Nothing in this edit yet
            </h2>
            <p className="mt-3 max-w-sm text-[14px] leading-[1.8] text-nf-ink/60" style={editorial}>
              New pieces join Naira Petite regularly. The full collection is a step away.
            </p>
            <button
              onClick={() => {
                // One write: clearing filters and the category in two calls
                // would race on the same stale search params.
                setActive("All");
                setSearchParams(new URLSearchParams(), { replace: true });
              }}
              className="press-scale mt-7 border border-nf-ink px-7 min-h-[48px] text-[10.5px] tracking-nf-28 text-nf-ink transition-colors duration-200 hover:bg-nf-ink hover:text-nf-ivory"
              style={jost}
            >
              VIEW ALL PIECES
            </button>
          </div>
        ) : (
          <>
            {/* "Showpiece" deals the grid again when what it shows changes: the key
                brings each card in afresh, one after the other. */}
            <div
              key={look === "c" ? filterSig : undefined}
              className={look === "now" ? "mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 pt-10 sm:gap-6 sm:px-6 lg:grid-cols-3 lg:gap-8" : LOOK_GRID[look]}
            >
              {visiblePieces.map((piece, i) => (
                <JewelCard key={cardKey(piece)} piece={piece} index={i} bestseller={isBestseller(piece.handle)} prefer={tone} />
              ))}
            </div>
            {unshown > 0 && (
              <div className="mx-auto flex max-w-6xl justify-center px-4 pt-8 sm:px-6">
                <button
                  onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                  className={`press-scale border border-nf-ink px-8 min-h-[48px] text-nf-ink transition-colors duration-200 hover:bg-nf-ink hover:text-nf-ivory ${look === "now" ? "text-[10.5px] tracking-nf-28" : "text-[12px] tracking-[0.16em]"}`}
                  style={jost}
                >
                  SHOW MORE ({unshown})
                </button>
              </div>
            )}
            <div className="pb-16" />
          </>
        )}

        {/* shop by category, after the full grid */}
        <JewelleryCategories />






        {/* collections, internal linking (collapsed, still in the DOM for crawlers) */}
        <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
          <details className="group border-t border-nf-ink/10 pt-6">
            <summary className="flex min-h-[44px] cursor-pointer list-none items-center text-[11px] tracking-nf-28 text-nf-ink/55 transition-colors hover:text-nf-ink" style={jost}>
              SHOP BY COLLECTION
            </summary>
            <nav aria-label="Jewellery collections" className="mt-5 flex flex-wrap gap-2.5">
              {collectionLinks.map((c) => (
                <Link
                  key={c.slug}
                  to={`/jewellery/collections/${c.slug}`}
                  className="inline-flex min-h-[44px] items-center border border-nf-ink/20 px-3.5 text-[9.5px] tracking-nf-20 text-nf-ink/60 transition-colors hover:border-nf-ink hover:text-nf-ink"
                  style={jost}
                >
                  {(c.crumb ?? c.category ?? c.h1).toUpperCase()}
                </Link>
              ))}
            </nav>
          </details>
        </section>

        {/* faq, collapsed by default so the page stays quiet */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <details className="border-t border-nf-ink/10 pt-6">
            <summary className="flex min-h-[44px] cursor-pointer list-none items-center text-[11px] tracking-nf-28 text-nf-ink/55 transition-colors hover:text-nf-ink" style={jost}>
              GOOD TO KNOW
            </summary>
            <dl className="mt-6 max-w-3xl space-y-6">
              {hubFaqs.map((f) => (
                <div key={f.q}>
                  <dt className="text-[14px] tracking-nf-4 md:text-[16px]" style={jost}>{f.q}</dt>
                  <dd className="mt-2 text-[14px] leading-[1.85] text-nf-ink/65 md:text-[15px]" style={editorial}>{f.a}</dd>
                </div>
              ))}
            </dl>
          </details>
        </section>
        </main>

        <Footer />
        {/* Look "c": what the bag has earned, at the foot of the shop. */}
        {look === "c" && <OfferDock />}
        <SavedShopData
          shop={() =>
            isLive && asSaved
              ? {
                  page: pathname,
                  total: pieces.length,
                  tones: Object.fromEntries(toneCounts(inCategory).map(({ tone: colour, count: held }) => [colour.key, held])),
                  cards: visiblePieces.map((piece) => ({ piece, ...(popularHandles.has(piece.handle) ? { bestseller: true } : {}) })),
                }
              : null
          }
        />
      </div>
    </>
  );
};

export default Jewellery;
