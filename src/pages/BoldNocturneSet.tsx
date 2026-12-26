import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Footer from "@/components/Footer";
import PageSEO, { breadcrumbLd } from "@/components/PageSEO";
import JewelCard from "@/components/jewellery/JewelCard";
import RingAtelierBackdrop from "@/components/jewellery/RingAtelierBackdrop";
import JewelFilterBar, {
  applyJewelFilters,
  parsePriceBound,
  SORT_OPTIONS,
  type JewelFilters,
} from "@/components/jewellery/JewelFilterBar";
import type { JewelCategory } from "@/data/jewellery";
import { resolveEdit } from "@/data/adsEdit";
import { NOCTURNE_PATH } from "@/data/boldNocturneSet";
import { SITE_URL } from "@/data/seoContent";
import { NOCTURNE_EMBED_ID, useBoldNocturneSet } from "@/hooks/useBoldNocturneSet";
import { useLiveJewellery } from "@/hooks/useLiveJewellery";
import { leanPiece, offerLine, paramsForView, rupees, setTotal, viewOf, withCatalogue, type SetView } from "@/lib/boldNocturneSet";
import { cardKey, colourCards } from "@/lib/colourCards";
import { cleanTag } from "@/lib/shopFilters";
import { placeSoldOut } from "@/lib/shopOrder";
import { shopifyOgImage } from "@/lib/shopifyImage";

/* NOTE, deliberate: as on GoldenHourEdit and /jewellery, --font-cormorant is
   defined nowhere and these headings inherit the app sans; that is the
   approved look (docs/design-tokens.md, "The display-font landmine"). */
const velista = { fontFamily: "var(--font-cormorant), 'Velista', Georgia, serif" } as const;
const editorial = { fontFamily: "var(--nf-font-editorial)" } as const;
const jost = { fontFamily: "var(--nf-font-label)" } as const;

const filters: Array<"All" | JewelCategory> = ["All", "Rings", "Bracelets", "Earrings", "Necklaces"];

const VIEWS: ReadonlyArray<{ key: SetView; label: string }> = [
  { key: "set", label: "THE SET" },
  { key: "bestsellers", label: "OUR BESTSELLERS" },
  { key: "all", label: "ALL PIECES" },
];

/* The catalogue opens with a screen and a bit of pieces, as /jewellery does:
   all of them up front pulled megabytes of photographs nobody scrolled to. */
const PAGE_SIZE = 30;

const CANONICAL = `${SITE_URL}${NOCTURNE_PATH}`;
const NAME = "The Bold Nocturne Set";

/*
  The Bold Nocturne set, at /bold-nocturne-set: the page its adverts link to
  ("WEAR BOTH.", the owner, 4 Dec 2026: "Make one landing page for these 3
  set ... like other all product page ... For ads").

  Laid out as GoldenHourEdit is, which is laid out as the shop-all page: the
  same hero, the same JewelCard grid, and in the two catalogue views the same
  category pills and filter bar. A switch on top picks the view, kept in the
  address with replace (Back still leaves the page, the advert's utm_* and
  fbclid stay): THE SET (the three pieces, the default), OUR BESTSELLERS (the
  curated list GoldenHourEdit calls its bestsellers) and ALL PIECES.

  Nothing here sells a "set". Each card is the shared JewelCard, which adds
  that piece's own Shopify variant to the shared bag, so stock comes off each
  of the three listings once, at Shopify's checkout, and the buy-more offer is
  the bag's own. Every word about the pieces is their listings'; every rupee
  is the listing's or promo.ts's.

  Indexed and pre-built (scripts/routes.ts), so an advert click paints from
  the HTML: the page carries its three listings for the first render
  (`nf-nocturne-set`) and a small bundled copy behind that
  (data/boldNocturneSetSnapshot), never the 500 KB catalogue snapshot.
*/
const BoldNocturneSet = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const view = viewOf(searchParams.get("view"));
  const paramCategory = searchParams.get("category");
  const active = (filters.find((f) => f.toLowerCase() === (paramCategory ?? "").toLowerCase()) ?? "All") as "All" | JewelCategory;

  const set = useBoldNocturneSet();
  /* The 430 KB catalogue is asked for only once a shopper opens a view that
     shows it; an advert click on the set never pays for it. */
  const { jewellery, isLive: catalogueLive } = useLiveJewellery(view !== "set");
  const setPieces = useMemo(
    () => withCatalogue(set.pieces, set.isLive && catalogueLive ? jewellery : null),
    [set.pieces, set.isLive, catalogueLive, jewellery],
  );
  const total = useMemo(() => setTotal(setPieces), [setPieces]);

  const edit = useMemo(() => {
    if (view === "bestsellers") return resolveEdit(jewellery);
    if (view === "all") return colourCards(jewellery);
    return [];
  }, [view, jewellery]);
  const visibleFilters = useMemo(
    () => filters.filter((filter) => filter === "All" || edit.some((piece) => piece.category === filter)),
    [edit],
  );

  const write = (params: URLSearchParams) => setSearchParams(params, { replace: true });
  const setView = (next: SetView) => {
    if (next !== view) write(paramsForView(searchParams, next));
  };
  const selectCategory = (next: "All" | JewelCategory) => {
    const params = new URLSearchParams(searchParams);
    if (next === "All") params.delete("category");
    else params.set("category", next);
    write(params);
  };

  const activeFilters: JewelFilters = useMemo(() => {
    const sortParam = searchParams.get("sort");
    return {
      sort: (SORT_OPTIONS.find((o) => o.key === sortParam)?.key ?? "featured") as JewelFilters["sort"],
      maxPrice: parsePriceBound(searchParams.get("under")),
      minPrice: parsePriceBound(searchParams.get("over")),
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
    write(params);
  };

  const shownCategory = visibleFilters.includes(active) ? active : "All";
  const inCategory = useMemo(
    () => (shownCategory === "All" ? edit : edit.filter((p) => p.category === shownCategory)),
    [shownCategory, edit],
  );
  /* The curated list keeps its order, with a sold-out piece moved to its end:
     kept in place, as GoldenHourEdit keeps it, Rivière of Light (sold out on
     4 Dec 2026) was the first card an advert click on this view saw. The
     catalogue sinks sold-out pieces as /jewellery does. */
  const pieces = useMemo(
    () =>
      view === "bestsellers"
        ? applyJewelFilters(inCategory, activeFilters)
        : placeSoldOut(applyJewelFilters(inCategory, activeFilters)),
    [view, inCategory, activeFilters],
  );

  const gridSig = `${view}|${shownCategory}|${JSON.stringify(activeFilters)}`;
  const [shown, setShown] = useState({ sig: gridSig, count: PAGE_SIZE });
  const visibleCount = shown.sig === gridSig ? shown.count : PAGE_SIZE;
  const visiblePieces = pieces.slice(0, visibleCount);

  /* A view switched from far down the catalogue opens at its top. */
  const [lastView, setLastView] = useState(view);
  useEffect(() => {
    if (view === lastView) return;
    setLastView(view);
    const switchEl = document.getElementById("nocturne-views");
    if (switchEl && switchEl.getBoundingClientRect().top < 0) switchEl.scrollIntoView({ block: "start" });
  }, [view, lastView]);

  return (
    <>
      <PageSEO
        title="The Bold Nocturne Set: Drops, Bracelet and Chain"
        description="The Bold Nocturne Drops, Bracelet and Chain by Naira Petite: polished oval links with one pavé set link, a PVD 18K gold coating on surgical stainless steel, waterproof and tarnish free."
        canonical={CANONICAL}
        /* The share card's photo at 1200px as a JPEG (lib/shopifyImage): the
           full-size original is several MB, which WhatsApp drops silently. */
        image={setPieces[0]?.image ? shopifyOgImage(setPieces[0].image) : undefined}
        jsonLd={[
          breadcrumbLd([
            { name: "Home", url: `${SITE_URL}/` },
            { name: "Jewellery", url: `${SITE_URL}/jewellery` },
            { name: NAME, url: CANONICAL },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: NAME,
            numberOfItems: setPieces.length,
            itemListElement: setPieces.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: p.name,
              url: `${SITE_URL}/jewellery/${p.handle}`,
            })),
          },
        ]}
      />
      {/* The listings the pre-built page was made from, read by the first render (hooks/useBoldNocturneSet). */}
      <script
        type="application/json"
        id={NOCTURNE_EMBED_ID}
        dangerouslySetInnerHTML={{ __html: JSON.stringify({ pieces: set.pieces.map(leanPiece) }).replace(/</g, "\\u003c") }}
      />
      <div className="relative bg-nf-ivory pt-[107px] text-nf-ink md:pt-[114px] lg:pt-[132px]">
        {/* The page's one main landmark; the footer stays outside it. */}
        <main>
          {/* hero block, the pressed-flower wash of the shop-all page */}
          <div className="relative overflow-hidden bg-[#FBF3EC]">
            <div className="pointer-events-none absolute inset-0 z-0">
              <RingAtelierBackdrop variant="section" />
            </div>
            <div className="relative z-10 mx-auto max-w-6xl px-4 pb-6 pt-6 sm:px-6 md:pt-10">
              <p className="text-[10px] tracking-nf-40 text-nf-gold-shadow" style={jost}>NAIRA PETITE</p>
              <h1 className="mt-3 text-[30px] leading-[1.05] md:text-[48px]" style={velista}>
                {NAME}
              </h1>
              {/* Both sentences are the three listings' own: the drops are
                  "the same links as our Bold Nocturne Chain and Bracelet",
                  and each lists the same plating, material and care. */}
              <p className="mt-3 max-w-xl text-[14px] leading-[1.8] text-nf-ink/60 md:text-[16px]" style={editorial}>
                The same polished oval links at the ear, the wrist and the neck. PVD 18K gold coating on surgical stainless steel, waterproof and tarnish free.
              </p>
              <p className="mt-3 text-[10.5px] tracking-nf-18 text-nf-gold-deep" style={jost}>
                {offerLine().toUpperCase()}
              </p>
            </div>
          </div>

          {/* the set / bestsellers / whole catalogue switch */}
          <div id="nocturne-views" className="mx-auto mt-6 flex max-w-6xl scroll-mt-[120px] justify-center px-4 sm:px-6 md:scroll-mt-[130px] lg:scroll-mt-[144px]">
            <div role="group" aria-label="Show" className="inline-flex border border-nf-ink/25">
              {VIEWS.map((o) => (
                <button
                  key={o.key}
                  type="button"
                  onClick={() => setView(o.key)}
                  aria-pressed={view === o.key}
                  className={`press-scale inline-flex min-h-[44px] items-center whitespace-nowrap px-3 text-[10px] tracking-nf-18 transition-colors sm:px-6 sm:text-[10.5px] ${
                    view === o.key ? "bg-nf-ink text-nf-ivory" : "text-nf-ink/60 hover:text-nf-ink"
                  }`}
                  style={jost}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {view === "set" ? (
            <>
              {/* The cards are h3s: name their level-2 section, for screen readers only. */}
              <h2 className="sr-only">The three pieces</h2>
              <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 pt-8 sm:gap-6 sm:px-6 lg:grid-cols-3 lg:gap-8">
                {setPieces.map((piece, i) => (
                  <JewelCard key={piece.handle} piece={piece} index={i} />
                ))}
              </div>
              {total && (
                <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 text-center sm:px-6">
                  <p className="text-[10px] tracking-nf-32 text-nf-gold-deep" style={jost}>ALL THREE IN ONE BAG</p>
                  <p className="mt-2 text-[22px] leading-[1.2] md:text-[26px]" style={velista}>
                    <span className="mr-2 text-[0.75em] text-nf-ink/45 line-through">{rupees(total.full)}</span>
                    {rupees(total.withOffer)}
                  </p>
                  <p className="mx-auto mt-2 max-w-sm text-[13px] leading-[1.7] text-nf-ink/60" style={editorial}>
                    With the extra {Math.round(total.rate * 100)}% off, taken in your bag. Add each piece above.
                  </p>
                </div>
              )}
              {!total && <div className="pb-16" />}
            </>
          ) : (
            <>
              {/* category pills */}
              <div className="sticky top-[107px] z-20 mt-2 bg-nf-ivory py-4 md:top-[114px] md:py-5 lg:top-[132px]">
                <div className="mx-auto flex max-w-6xl flex-nowrap items-center gap-2 overflow-x-auto scrollbar-hide px-4 sm:justify-center sm:overflow-visible sm:px-6">
                  {visibleFilters.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => selectCategory(f)}
                      aria-pressed={shownCategory === f}
                      className={`press-scale shrink-0 inline-flex items-center border px-4 min-h-[44px] text-[10px] tracking-nf-18 transition-colors duration-200 sm:px-5 sm:text-[11px] sm:tracking-nf-30 ${
                        shownCategory === f ? "border-nf-ink bg-nf-ink text-nf-ivory" : "border-nf-ink/25 text-nf-ink/70 hover:border-nf-ink/60"
                      }`}
                      style={jost}
                    >
                      {f.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <JewelFilterBar pieces={inCategory} value={activeFilters} onChange={setFilters} counted={catalogueLive} />

              <h2 className="sr-only">{view === "bestsellers" ? "Our bestsellers" : "All pieces"}</h2>
              {pieces.length === 0 ? (
                <div className="mx-auto flex max-w-6xl flex-col items-center px-6 pb-24 pt-16 text-center">
                  <p className="text-[26px] leading-[1.15] md:text-[32px]" style={velista}>
                    Nothing matches these filters
                  </p>
                  <button
                    type="button"
                    onClick={() => write(paramsForView(searchParams, view))}
                    className="press-scale mt-7 border border-nf-ink px-7 min-h-[48px] text-[10.5px] tracking-nf-28 text-nf-ink transition-colors duration-200 hover:bg-nf-ink hover:text-nf-ivory"
                    style={jost}
                  >
                    CLEAR FILTERS
                  </button>
                </div>
              ) : (
                <>
                  <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 pt-10 sm:gap-6 sm:px-6 lg:grid-cols-3 lg:gap-8">
                    {visiblePieces.map((piece, i) => (
                      <JewelCard key={cardKey(piece)} piece={piece} index={i} />
                    ))}
                  </div>
                  {visibleCount < pieces.length && (
                    <div className="mx-auto flex max-w-6xl justify-center px-4 pt-8 sm:px-6">
                      <button
                        type="button"
                        onClick={() => setShown({ sig: gridSig, count: visibleCount + PAGE_SIZE })}
                        className="press-scale border border-nf-ink px-8 min-h-[48px] text-[10.5px] tracking-nf-28 text-nf-ink transition-colors duration-200 hover:bg-nf-ink hover:text-nf-ivory"
                        style={jost}
                      >
                        SHOW MORE ({pieces.length - visibleCount})
                      </button>
                    </div>
                  )}
                  <div className="pb-16" />
                </>
              )}
            </>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
};

export default BoldNocturneSet;
