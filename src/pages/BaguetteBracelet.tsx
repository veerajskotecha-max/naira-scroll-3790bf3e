import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Frame from "@/components/calm/shop/Frame";
import { press } from "@/components/calm/shop/press";
import { Press } from "@/components/calm/Story";
import JsonLd from "@/components/JsonLd";
import PincodeChecker from "@/components/product/PincodeChecker";
import { discountPercent } from "@/components/jewellery/JewelPriceTag";
import { ImageLightbox } from "@/components/ui/image-lightbox";
import { CleanDropdown, CleanDropdowns, CleanFact, CleanFacts, CleanPrice, CleanStyles, cleanButton, percent } from "@/components/clean";
import BaguetteColours from "@/components/baguette/BaguetteColours";
import BaguetteStack from "@/components/baguette/BaguetteStack";
import BaguetteStyles from "@/components/baguette/BaguetteStyles";
import NearView from "@/components/pdp/NearView";
import PdpAssurances from "@/components/pdp/PdpAssurances";
import PdpOfferTracker from "@/components/pdp/PdpOfferTracker";
import PdpStyles from "@/components/pdp/PdpStyles";
import PdpTrust from "@/components/pdp/PdpTrust";
import RenewStyles from "@/components/pdp/RenewStyles";
import { ledeOf, offerLine } from "@/components/pdp/renew";
import { usePromoCode } from "@/components/pdp/usePromoCode";
import { useReveal } from "@/components/pdp/useReveal";
import { useCart } from "@/contexts/CartContext";
import { BAGUETTE_HANDLES, BAGUETTE_PATH } from "@/data/baguetteBracelet";
import { PREORDER_NOTE, preorderWhatsAppUrl, SOLD_OUT_LEAD, WHATSAPP_NUMBER, type JewelPiece } from "@/data/jewellery";
import { BAGUETTE_EMBED_ID, useBaguetteColours } from "@/hooks/useBaguetteColours";
import { useBackToClose } from "@/hooks/useBackToClose";
import { useViewContent } from "@/hooks/useViewContent";
import { absoluteUrl } from "@/lib/absoluteUrl";
import { coloursLine, countWord, handleFromLink, isBuyable, leadPhotoOf, leanPiece, openingColour, photosOf, priceLine } from "@/lib/baguetteBracelet";
import { cartKeyOf } from "@/lib/cartLines";
import { fitTitle } from "@/lib/clipText";
import { galleryAlt } from "@/lib/galleryAlt";
import { GST_LABEL } from "@/lib/gst";
import { coatingOf, hasZirconeStone } from "@/lib/jewelleryPresentation";
import { addWorkingDays, deliveryRangeFromNow, formatDeliveryDate, getServiceability, isValidPincode } from "@/lib/serviceability";
import { OG_IMAGE_SIZE, shopifyImage, shopifyOgImage, shopifySrcSet } from "@/lib/shopifyImage";
import { PREPAID_RATE } from "@/lib/prepaid";
import { RETURN_OFFERS, RETURNS, SHOP_RATING, clientsLabel } from "@/lib/trust";
import { cartLineFor } from "@/lib/variants";

/*
  The Baguette Bracelet's landing page, at /baguette-bracelet: one bracelet in
  seven colours, on one page, for the adverts that launch the colours (the
  owner, 4 Dec 2026: "Make one landing page with baguette bracelet recent and
  its colors. We need for ads").

  Shopify sells each colour as a listing of its own, so an advert that shows
  all seven had nowhere to land that showed all seven. This page is the
  product page (JewelDetailNext) for the bracelet as a whole: the same clean
  and renewed layers, the same buy buttons, bag, offer panel, reassurances and
  dropdowns, with a row of colours that changes which listing all of it is
  about. It opens on the advert's first colour; an advert for one colour links
  to ?colour=navy.

    the chosen colour's photographs (the whole bracelet first, the advert's
    line on it) → the colours → the shop's rating → the name → the price →
    the colour's own first sentence and the count ("Seven colours, ₹1,299
    each") → the ticked benefits → Buy now and Add to bag → in stock and the
    arrival date → the reassurances → the buy-more offer, priced for this
    bracelet → "Stack the colours", where two or three are ticked and added
    together → four dropdowns → each colour's own page → reviews → press.

  It says nothing the listings and the product page do not already say. The
  price, the stock, the photographs and every sentence about a colour are that
  colour's listing; the count of colours is counted; the qualities, the care
  answers and the delivery terms are the product page's own, word for word;
  every rupee of the offer is promo.ts's. The one line of its own is the
  advert's: "New colours are here" (the seven were listed on 3 Dec 2026;
  retire it when they are no longer new).

  Indexed and pre-built like a product page (scripts/routes.ts), so an advert
  click paints from the HTML: the page carries its colours' listings for the
  first render (`nf-baguette`) and a bundled copy behind that
  (data/baguetteBraceletSnapshot).
*/

const PdpReviews = lazy(() => import("@/components/pdp/PdpReviews"));

const CANONICAL = `https://nairaflore.com${BAGUETTE_PATH}`;
const NAME = "Baguette Bracelet";
/** The launch advert's own headline, on the first photograph. */
const NEW_LINE = "New colours are here";
const linen = "bg-[var(--nc-linen)]";
/* A transparent 1×1 GIF: what a screen gets from a <picture> whose source is not for it. */
const BLANK_PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const HERO_WIDTHS = [480, 600, 720, 800, 900, 1000, 1200, 1400];
const HERO_SIZES = "(max-width: 1024px) 100vw, 50vw";

/* "Length: Approximately 17.5cm" → { label: "Length", value: "Approximately 17.5 cm" }, as the product page reads a listing's details. */
const tidy = (value: string) =>
  value
    .trim()
    .replace(/(\d)\s*-\s*(\d)/g, "$1–$2")
    .replace(/(\d)(cm|mm)\b/g, "$1 $2");
const specsOf = (piece: JewelPiece) =>
  (piece.details ?? []).map((line) => {
    const at = line.indexOf(":");
    return at > 0 ? { label: line.slice(0, at).trim(), value: tidy(line.slice(at + 1)) } : { label: "", value: tidy(line) };
  });

/* The colour stays in the address, so the page reloads, is shared and opens in
   another browser on the colour being looked at. Written to the address bar
   directly, not through the router: a router step is a page view to the pixel
   (PixelEvents reports every change of path or query), and a shopper trying
   seven colours would be seven page views. */
const writeColour = (colour: string) => {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set("colour", colour.toLowerCase());
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  } catch {
    /* the page works the same without it */
  }
};

const BaguetteBracelet = () => {
  const { search } = useLocation();
  const [searchParams] = useSearchParams();
  /* The colour the page was linked on: read once, on arrival. */
  const linked = useRef(searchParams.get("colour")).current;
  const { colours, isLive } = useBaguetteColours(handleFromLink(linked) ?? BAGUETTE_HANDLES[0]);
  /* The colour chosen: the shopper's pick, else the one the page opened on.
     Once Shopify has answered, the opening colour is kept, so a later stock
     reading cannot change the colour under a shopper who has not picked. */
  const [chosen, setChosen] = useState<string | null>(null);
  const selected = colours.find((entry) => entry.handle === chosen) ?? openingColour(colours, linked);
  const selectedHandle = selected?.handle;
  useEffect(() => {
    if (isLive && !chosen && selectedHandle) setChosen(selectedHandle);
  }, [isLive, chosen, selectedHandle]);

  const { items, totalItems, subtotal, addItem, buyNow, setDrawerOpen, isLoading: cartLoading } = useCart();
  const promoCode = usePromoCode();
  const [buying, setBuying] = useState(false);

  /* Naira's palette for everything on screen while this page is open,
     including the bag and dialogs, which render outside the page; and, as on
     the product page, no film grain over the photographs on a laptop. */
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("nf-next");
    return () => root.classList.remove("nf-next");
  }, []);

  /* One product view per visit, as the product page sends one per piece: the
     colour the page opened on. Trying the other colours is choosing, as
     picking a metal is on a product page, and sends nothing; the colour
     bought is named by its own Add to bag. */
  const opened = useRef<JewelPiece | null>(null);
  if (!opened.current && selected) opened.current = selected.piece;
  useViewContent(opened.current, null, true, true);

  const photos = useMemo(() => (selected ? photosOf(selected.piece) : []), [selected]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  }, []);
  /* The phone's back closes the photo zoom, as it does the bag. */
  const zoom = useBackToClose("nfZoom", lightboxOpen, setLightboxOpen);
  const scrollRef = useRef<HTMLDivElement>(null);

  /* The line under the phone's photographs follows the swipe, read once per frame. */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!el.offsetWidth) return;
        const next = Math.round(el.scrollLeft / el.offsetWidth);
        setSelectedImage((cur) => (cur === next ? cur : next));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [photos.length]);

  /* Every colour has the same photographs in the same order, so a new colour
     keeps the photograph being looked at: on the wrist stays on the wrist.
     Once a colour has been tried, the others' copies of that photograph are
     fetched ahead, at the size this screen is showing, so the next colour
     changes at the tap. Phones only (a laptop shows four at once and has the
     line for them), once per visit, and never for a shopper saving data. */
  const warmed = useRef(false);
  const warmOthers = (pickedHandle: string) => {
    if (warmed.current || typeof window === "undefined") return;
    warmed.current = true;
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving || !window.matchMedia?.("(max-width: 767px)").matches) return;
    const shown = scrollRef.current?.querySelectorAll("img")[selectedImage]?.currentSrc;
    let width = 0;
    try {
      width = Number(new URL(shown ?? "").searchParams.get("width"));
    } catch {
      /* no photograph on screen to match */
    }
    if (!width) return;
    for (const entry of colours) {
      if (entry.handle === selectedHandle || entry.handle === pickedHandle) continue;
      const url = photosOf(entry.piece)[selectedImage];
      if (url) new Image().src = shopifyImage(url, width);
    }
  };
  const pick = (handle: string) => {
    const entry = colours.find((colour) => colour.handle === handle);
    if (!entry || handle === selectedHandle) return;
    warmOthers(handle);
    setChosen(handle);
    writeColour(entry.colour);
  };

  /* A dated promise, recomputed by every real visitor; the pre-built page
     carries none (see JewelDetailNext). A pincode the shopper has checked
     before gets its own date. */
  const [arrivesBy, setArrivesBy] = useState<string | null>(null);
  const [shipTo, setShipTo] = useState<{ pincode: string; eta: string } | null>(null);
  const noteShipTo = useCallback((pincode: string | null) => {
    const info = pincode && isValidPincode(pincode) ? getServiceability(pincode) : null;
    setShipTo(info ? { pincode: info.pincode, eta: formatDeliveryDate(addWorkingDays(new Date(), info.days)) } : null);
  }, []);
  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.webdriver) return;
    setArrivesBy(deliveryRangeFromNow());
    try {
      noteShipTo(localStorage.getItem("naira-pincode"));
    } catch {
      /* storage blocked: the range stays */
    }
  }, [noteShipTo]);
  /* The size guide photo is drawn once its row has been opened (see JewelDetailNext). */
  const [detailsSeen, setDetailsSeen] = useState(false);

  /* The phone's buy bar: shown whenever Add to bag is not fully on screen,
     but never over the price, the offer's steps or the stack's own button
     (two different Adds never share the screen). The product page's rule
     (JewelDetailNext), without the cases this page does not have. */
  const [barVisible, setBarVisible] = useState(false);
  const [priceOnScreen, setPriceOnScreen] = useState(true);
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const check = () => {
      const target = document.querySelector("#baguette-actions > button");
      if (!target) return;
      const r = target.getBoundingClientRect();
      const notFullyShown = r.bottom < 0 || r.bottom > window.innerHeight;
      const barHeight = barRef.current?.offsetHeight ?? 65;
      const price = document.getElementById("baguette-price")?.getBoundingClientRect();
      const priceClear = !price || price.bottom < window.innerHeight - barHeight;
      const rungs = document.querySelector("[data-offer-ladder] ul")?.getBoundingClientRect();
      const offerClear = !rungs || rungs.bottom > window.innerHeight || rungs.bottom < window.innerHeight - barHeight;
      const stack = document.querySelector("[data-stack-add]")?.getBoundingClientRect();
      const stackClear = !stack || stack.top >= window.innerHeight || stack.bottom <= 0;
      const next = notFullyShown && priceClear && offerClear && stackClear;
      const shown = Boolean(price && price.bottom > 0 && price.top < window.innerHeight);
      /* Writing the same value back keeps React from rendering at all. */
      setPriceOnScreen((cur) => (cur === shown ? cur : shown));
      setBarVisible((cur) => (cur === next ? cur : next));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    /* Deferred to the next frame: a state write inside the observer's own
       layout pass once blanked the product page (see JewelDetailNext). */
    let frame = 0;
    const ro = new ResizeObserver(() => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        check();
      });
    });
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      if (frame) cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, []);

  /* Sections below the buy area rise in as they are reached (useReveal). */
  const rootRef = useRef<HTMLDivElement>(null);
  useReveal(rootRef, `${colours.length}`);

  /* No colour left to show (every listing unlisted): the shop, with the
     advert's query kept, as the product page sends a piece it cannot find. */
  if (!selected) return <Navigate to={{ pathname: "/jewellery", search }} replace />;

  const piece = selected.piece;
  const soldOut = !isBuyable(selected);
  const saving = piece.compareAtPrice && piece.compareAtPrice > piece.price ? piece.compareAtPrice - piece.price : 0;
  const finish = coatingOf(piece);
  const specs = specsOf(piece);
  const lede = ledeOf(piece.blurb);
  const count = colours.length;
  const each = priceLine(colours);

  const line = cartLineFor(piece);
  /* This colour is already a line of the bag: the page stops selling it a
     second time (the product page's rule). One more of the same is a tap on
     + in the bag. */
  const inBag = !soldOut && items.some((item) => cartKeyOf(item) === cartKeyOf(line));
  /* What adding this colour does to a bag that already holds pieces, said
     beside the button it is about; nothing on an empty bag, where the offer
     panel below says it all. */
  const offerNote = !soldOut && totalItems > 0 ? offerLine({ subtotal, totalItems, promoCode }, piece.price, inBag) : "";

  const preorderHref = preorderWhatsAppUrl({ name: piece.name, handle: piece.handle, priceLabel: piece.priceLabel });
  const questionHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi Naira Flore, I have a question about the "${piece.name}".`)}`;
  /* Reservations never enter the payment flow. */
  const handlePreOrder = () => {
    window.open(preorderHref, "_blank", "noopener,noreferrer");
  };
  /* The bag opens at the tap with the piece on its way in (see JewelDetailNext). */
  const handleAddToCart = async () => {
    if (soldOut) return handlePreOrder();
    setDrawerOpen(true);
    if (inBag) return;
    await addItem(line);
  };
  const handleBuyNow = async () => {
    if (soldOut) return handlePreOrder();
    if (buying || cartLoading) return;
    setBuying(true);
    try {
      await buyNow(line);
    } finally {
      setBuying(false);
    }
  };

  /* The rating scrolls to the reviews without a history step of its own. */
  const toReviews = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    (document.getElementById("customer-reviews") ?? document.querySelector('[data-slot="reviews"]'))?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  /* "Check pincode" under the buttons opens the delivery row and puts the cursor in its field. */
  const toDelivery = () => {
    const panel = document.getElementById("baguette-panel-delivery");
    const row = panel?.closest("details");
    if (!row) return;
    row.open = true;
    row.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => panel?.querySelector("input")?.focus({ preventScroll: true }), 450);
  };

  /* Tarnish and skin, answered as the product page answers them for this
     listing (JewelDetailNext `care`): the same two sentences, so the two pages
     can never promise differently. baguettePage.test.ts holds them together. */
  const finishInSentence = /^[A-Z]{2}/.test(finish) ? finish : finish.charAt(0).toLowerCase() + finish.slice(1);
  const steel = /stainless steel/i.test(piece.materials);
  const waterproof = /waterproof/i.test(piece.materials) || /waterproof/i.test(piece.care ?? "");
  const care = [
    {
      q: "Will it tarnish?",
      a: `It is ${finishInSentence}${steel && !/steel/i.test(finish) ? " on surgical stainless steel" : ""}${
        waterproof ? ", waterproof and made not to tarnish" : ", made to resist tarnish"
      }, and the finish is covered by our 3-year plating assurance.`,
    },
    {
      q: "Sensitive skin?",
      a: `Every Naira piece is made to be skin-safe for everyday wear${steel ? ", on a surgical stainless steel base" : ""}.`,
    },
  ];

  const names = colours.map((entry) => entry.colour.toLowerCase());
  const namesSaid = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];
  const title = fitTitle(`${NAME} in ${countWord(count)} ${count === 1 ? "Colour" : "Colours"}`);
  const description = `A slim tennis bracelet of baguette cut cubic zirconia, set crosswise, in ${namesSaid}. ${each ? `${each.charAt(0).toUpperCase()}${each.slice(1)}, with` : "With"} free insured shipping across India.`;
  /* The first colour's photograph, whichever colour is being looked at: the
     page's card does not change with the shopper's pick. */
  const ogImageUrl = absoluteUrl(shopifyOgImage(leadPhotoOf(colours[0].piece)));
  const prerendering = typeof navigator !== "undefined" && navigator.webdriver;
  const alts = photos.map((url, index) => galleryAlt(piece, url, index));
  const openLabel = (index: number) => {
    const label = `Open ${piece.name} image ${index + 1} full screen`;
    return alts[index] === `${piece.name} view ${index + 1}` ? label : `${label}: ${alts[index]}`;
  };

  /* The phone's photographs: edge to edge, swiped, a 2px line under them
     saying which one is showing. A slide keeps its place when the colour
     changes (keyed by its number, not its photograph), so the photograph is
     swapped where it stands. */
  const MobileGallery = (
    <div className="relative">
      <div
        ref={scrollRef}
        className="scrollbar-hide flex snap-x snap-mandatory overflow-x-auto"
        style={{ scrollbarWidth: "none", WebkitOverflowScrolling: "touch", overscrollBehaviorX: "contain" }}
      >
        {photos.map((url, i) => (
          <div key={i} className="relative w-full shrink-0 snap-center" style={{ scrollSnapStop: "always" }}>
            <button
              type="button"
              onClick={() => openLightbox(i)}
              className={`bq-frame block w-full cursor-zoom-in p-0 ${linen}`}
              style={{ aspectRatio: "1/1" }}
              aria-label={openLabel(i)}
            >
              {(i === 0 || !prerendering) && (
                <img
                  src={shopifyImage(url, 900)}
                  srcSet={shopifySrcSet(url, i === 0 ? HERO_WIDTHS : [480, 720, 900, 1200]) || undefined}
                  sizes={i === 0 ? HERO_SIZES : "100vw"}
                  alt={alts[i]}
                  className="h-full w-full object-cover"
                  width={900}
                  height={900}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  decoding={i === 0 ? "sync" : "async"}
                />
              )}
            </button>
            {i === 0 && <p className="rn-tag">{NEW_LINE}</p>}
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <div className="nc-segs" aria-hidden="true">
          {photos.map((_, i) => (
            <span key={i} data-on={i === selectedImage ? "" : undefined} />
          ))}
        </div>
      )}
    </div>
  );

  /* A laptop's photographs: four in a grid beside the column, the rest (the
     size guide) behind a mark on the last, as on the product page. */
  const DesktopGallery = (() => {
    const shown = photos.slice(0, 4);
    const more = photos.length - shown.length;
    const gridClass = shown.length <= 1 ? "grid grid-cols-1 grid-rows-1" : shown.length === 2 ? "grid grid-cols-1 grid-rows-2" : "grid grid-cols-2 grid-rows-2";
    return (
      <div className={`${gridClass} h-full min-h-full w-full gap-[4px]`}>
        {shown.map((url, i) => (
          <button
            type="button"
            key={i}
            onClick={() => openLightbox(i)}
            className={`relative block min-h-0 w-full cursor-zoom-in overflow-hidden p-0 ${linen} ${shown.length === 3 && i === 0 ? "col-span-2" : ""}`}
            style={{ height: "100%" }}
            aria-label={openLabel(i)}
          >
            {i === 0 ? (
              <img
                src={shopifyImage(url, 900)}
                srcSet={shopifySrcSet(url, HERO_WIDTHS) || undefined}
                sizes={HERO_SIZES}
                alt={alts[i]}
                className="h-full w-full object-cover"
                width={1000}
                height={1000}
                loading="eager"
                fetchPriority="high"
                decoding="sync"
              />
            ) : (
              /* Photographs two to four are on this grid only, which a phone
                 never shows: only a laptop-width screen picks their source,
                 a phone gets a one-pixel blank (see JewelDetailNext). */
              <picture className="contents">
                <source media="(min-width: 768px)" srcSet={shopifySrcSet(url, [600, 800, 1000, 1400]) || shopifyImage(url, 1000)} sizes={HERO_SIZES} />
                <img src={BLANK_PIXEL} alt={alts[i]} className="h-full w-full object-cover" width={1000} height={1000} loading="lazy" decoding="async" />
              </picture>
            )}
            {i === 0 && <span className="rn-tag">{NEW_LINE}</span>}
            {more > 0 && i === shown.length - 1 && (
              <span className="nc-label absolute bottom-3 right-3 bg-[var(--nc-ivory)] px-2.5 py-1.5">
                +{more} {more === 1 ? "photo" : "photos"}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  })();

  return (
    <Frame loose>
      {/* Everything the clean system draws: the header and the foot stand
          outside it, or they would inherit this root's face and line height. */}
      <div ref={rootRef} className="nf-clean rn-page min-h-screen" data-baguette-page data-colour={selected.colour.toLowerCase()}>
        <CleanStyles />
        <PdpStyles />
        <RenewStyles />
        <BaguetteStyles />
        <Helmet>
          <title>{title}</title>
          <meta name="description" content={description} />
          <link rel="canonical" href={CANONICAL} />
          <meta name="robots" content="index, follow, max-image-preview:large" />
          <meta property="og:type" content="website" />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={description} />
          <meta property="og:image" content={ogImageUrl} />
          <meta property="og:image:secure_url" content={ogImageUrl} />
          <meta property="og:image:type" content="image/jpeg" />
          <meta property="og:image:width" content={String(OG_IMAGE_SIZE)} />
          <meta property="og:image:height" content={String(OG_IMAGE_SIZE)} />
          <meta property="og:image:alt" content={`${NAME} in ${coloursLine(count).toLowerCase()}`} />
          <meta property="og:url" content={CANONICAL} />
          <meta property="og:site_name" content="Naira Flore" />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={title} />
          <meta name="twitter:description" content={description} />
          <meta name="twitter:image" content={ogImageUrl} />
        </Helmet>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://nairaflore.com/" },
              { "@type": "ListItem", position: 2, name: "Jewellery", item: "https://nairaflore.com/jewellery" },
              { "@type": "ListItem", position: 3, name: NAME, item: CANONICAL },
            ],
          }}
        />
        {/* The colours as a list of their own pages, each of which carries its Product data. */}
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `${NAME}: ${coloursLine(count).toLowerCase()}`,
            numberOfItems: count,
            itemListElement: colours.map((entry, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: entry.piece.name,
              url: `https://nairaflore.com/jewellery/${entry.handle}`,
            })),
          }}
        />
        {/* The listings the pre-built page was made from, read by the first render (hooks/useBaguetteColours). */}
        <script
          type="application/json"
          id={BAGUETTE_EMBED_ID}
          dangerouslySetInnerHTML={{ __html: JSON.stringify({ pieces: colours.map((entry) => leanPiece(entry.piece)) }).replace(/</g, "\\u003c") }}
        />

        {/* The page's one main landmark; the footer and the phone's buy bar stay outside it. */}
        <main className="pb-12 lg:pb-16">
          <div className="mx-auto hidden max-w-[1400px] px-6 pb-3 pt-[72px] md:block lg:pt-[96px]">
            <nav aria-label="Breadcrumb" className="nc-small flex items-center gap-2 pt-2 [@media(max-height:760px)]:pt-0">
              <Link to="/" className="nc-tap -mx-1.5 px-1.5">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/jewellery" className="nc-tap">Jewellery</Link>
              <span aria-hidden="true">/</span>
              <span className="nc-small nc-small--ink" aria-current="page">{NAME}</span>
            </nav>
          </div>

          {/* Phone gallery. Both galleries are in the page and CSS shows one (see JewelDetailNext). */}
          <div className="pt-[52px] md:hidden">{MobileGallery}</div>

          <div className="mx-auto max-w-[1400px] md:px-6">
            <div className="flex flex-col lg:grid lg:items-start lg:gap-0" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div className="hidden md:block lg:sticky lg:top-[100px] lg:h-[calc(100vh-116px)] lg:self-start">{DesktopGallery}</div>

              <div className="w-full px-4 pt-2.5 md:px-0 md:pt-6 lg:pl-10 lg:pt-0 xl:pl-12 min-[1440px]:pl-16">
                <div className="lg:max-w-[600px]">
                  {/* The colours and the head: colours first on a phone, right
                      under the photograph they change; after the price on a
                      laptop (baguette.css `.bq-head`). */}
                  <div className="bq-head">
                    <div className="lg:mt-5">
                      <p className="hidden min-h-[24px] items-baseline gap-2 lg:flex">
                        <span className="nc-label">Colour</span>
                        <span className="nc-small nc-small--ink">{selected.colour}</span>
                      </p>
                      <div className="lg:mt-2">
                        <BaguetteColours colours={colours} selected={selected.handle} onPick={pick} />
                      </div>
                    </div>

                    <div className="mt-3.5 lg:mt-0">
                      {/* The shop's own rating (lib/trust), the way down to the reviews: proof before the name. */}
                      <a
                        href="#customer-reviews"
                        onClick={toReviews}
                        className="nc-small nc-tap gap-1"
                        aria-label={`Rated ${SHOP_RATING} out of 5. Trusted by ${clientsLabel} clients. Jump to reviews.`}
                      >
                        <span aria-hidden="true" className="nc-star">★</span>
                        <span className="nc-small nc-small--ink">{SHOP_RATING}/5</span>
                        <span aria-hidden="true">·</span>
                        <span className="nc-link">Trusted by {clientsLabel} clients</span>
                      </a>
                      <h1 className="nc-title mt-0.5">{NAME}</h1>
                      <CleanPrice
                        id="baguette-price"
                        className="mt-1.5"
                        price={piece.priceLabel}
                        compareAt={saving > 0 ? piece.compareAtLabel : null}
                        percentOff={saving > 0 ? discountPercent(piece) : null}
                        note={`incl. ${GST_LABEL}`}
                      />
                      {/* The chosen colour's own first sentence, then the count: read out when the colour changes. */}
                      <p className="nc-text rn-lede" aria-live="polite" data-lede>
                        {lede ? `${lede} ` : ""}
                        {coloursLine(count)}
                        {each ? `, ${each}` : ""}.
                      </p>
                    </div>
                  </div>

                  {/* The product page's own ticked benefits, for this listing. */}
                  <PdpAssurances items={["Anti-tarnish", "Skin-friendly", finish, hasZirconeStone(piece) && "Zircone stone"]} />

                  <p className="rn-offer-note nc-small nc-gold" data-offer-note aria-live="polite" hidden={!offerNote}>
                    {offerNote}
                  </p>
                  {/* The buttons are this box's own children: the phone's buy
                      bar watches the first of them. Buy now, then the one
                      filled button with the price in it. A colour that cannot
                      ship now has one button, and it says where it leads. */}
                  <div id="baguette-actions" className={`rn-actions ${offerNote ? "mt-3" : "mt-5"}`}>
                    {!soldOut && (
                      <button type="button" onClick={handleBuyNow} disabled={cartLoading || buying} className={`${cleanButton()} rn-buy`}>
                        {buying ? "Opening…" : "Buy now"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      disabled={cartLoading || buying}
                      className={cleanButton({ fill: "ink" })}
                      data-in-bag={inBag ? "" : undefined}
                    >
                      {soldOut ? (
                        "Pre-order on WhatsApp"
                      ) : inBag ? (
                        "View bag"
                      ) : (
                        <>
                          Add to bag
                          <span className="rn-price-in">{piece.priceLabel}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="rn-ship" data-ship>
                    {soldOut ? (
                      `${selected.colour} is sold out for now. ${SOLD_OUT_LEAD}, gift-boxed.`
                    ) : (
                      <>
                        <span className="rn-dot" aria-hidden="true" />
                        <strong>{selected.colour} in stock</strong>
                        {shipTo ? (
                          <span>
                            To {shipTo.pincode} by {shipTo.eta}
                          </span>
                        ) : (
                          arrivesBy && <span>Arrives {arrivesBy}</span>
                        )}
                        <button type="button" onClick={toDelivery} className="nc-link nc-link--ink nc-tap">
                          {shipTo ? "Change" : "Check pincode"}
                        </button>
                      </>
                    )}
                  </p>
                  {/* Four promises the shop already makes, and the ways to pay. */}
                  <PdpTrust reserved={soldOut} questionHref={questionHref} />
                  {/* The Buy steps, priced for this bracelet and filling with the bag. */}
                  {!soldOut && <PdpOfferTracker price={piece.price} />}

                  <BaguetteStack colours={colours} selected={selected.handle} />

                  <CleanDropdowns className="mt-8">
                    <CleanDropdown title="Description" id="baguette-panel-description">
                      <p>{piece.blurb}</p>
                      {piece.stylingTip && <p>{piece.stylingTip}</p>}
                    </CleanDropdown>

                    <CleanDropdown title="Details and size" id="baguette-panel-details" onToggle={(open) => open && setDetailsSeen(true)}>
                      {specs.length > 0 ? (
                        <CleanFacts bare>
                          {specs.map((spec, i) => (
                            <CleanFact key={i} label={spec.label || "Detail"}>
                              {spec.value}
                            </CleanFact>
                          ))}
                        </CleanFacts>
                      ) : (
                        <p>{piece.materials}</p>
                      )}
                      {piece.sizeGuide && detailsSeen && (
                        <img
                          src={shopifyImage(piece.sizeGuide, 720)}
                          srcSet={shopifySrcSet(piece.sizeGuide, [480, 720, 960]) || undefined}
                          sizes="(min-width: 1024px) 420px, 100vw"
                          alt={`${piece.name} size guide`}
                          loading="lazy"
                          decoding="async"
                          className={`block w-full max-w-[420px] ${linen}`}
                        />
                      )}
                    </CleanDropdown>

                    <CleanDropdown title="Care and plating" id="baguette-panel-care">
                      <p>{piece.care ?? "Store in the pouch, avoid perfume and chlorinated water, and wipe gently after wear."}</p>
                      {care.map((c) => (
                        <p key={c.q}>
                          <strong>{c.q}</strong> {c.a}
                        </p>
                      ))}
                    </CleanDropdown>

                    <CleanDropdown title="Delivery and returns" id="baguette-panel-delivery">
                      <p>
                        {soldOut ? `${SOLD_OUT_LEAD}. ` : arrivesBy ? `Order today and it arrives ${arrivesBy}. ` : `${PREORDER_NOTE} `}
                        Free insured shipping across India, dispatched from our Mumbai atelier.
                      </p>
                      {/* Cash on delivery is refused in some regions (lib/serviceability),
                          so it is promised for most pincodes and checked for hers below. */}
                      <p>
                        {!soldOut && `COD available on most pincodes: check yours below. ${percent(PREPAID_RATE)} off prepaid orders. `}
                        {RETURNS}: tell us within 7 days if a piece is faulty or its size is wrong. We offer {RETURN_OFFERS}.{" "}
                        <Link to="/exchange-return-policy" className="nc-link nc-link--ink whitespace-nowrap">
                          Read the policy
                        </Link>
                        .
                      </p>
                      <PincodeChecker preorder={soldOut} look="clean" onChecked={noteShipTo} />
                      <p>
                        <a href={questionHref} target="_blank" rel="noopener noreferrer" className="nc-link nc-link--ink nc-tap">
                          Questions? Chat with us on WhatsApp
                        </a>
                      </p>
                    </CleanDropdown>
                  </CleanDropdowns>

                  {/* Each colour is a listing with a page of its own: the way there, for the shopper and for search. */}
                  <nav aria-label="Each colour's own page" className="mt-8">
                    <p className="nc-label">Each colour on its own page</p>
                    <ul className="bq-links nc-small">
                      {colours.map((entry) => (
                        <li key={entry.handle}>
                          <Link to={`/jewellery/${entry.handle}`} className="nc-link nc-link--ink">
                            {entry.colour}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              </div>
            </div>
          </div>

          {/* Drawn as the shopper nears them (NearView), so their code and
              photographs do not compete with the first screen. */}
          <NearView className="rn-reveal" minHeight={520} slot="reviews">
            <Suspense fallback={<div className="min-h-[240px]" aria-hidden="true" />}>
              <PdpReviews productName={piece.name} variant="jewellery" />
            </Suspense>
          </NearView>

          <NearView className="rn-reveal" minHeight={144}>
            <div className="ca pt-12 md:pt-16">
              <Press {...press} />
            </div>
          </NearView>
        </main>
      </div>

      {/* Phone buy bar: the colour and its price, then the same two buttons, pinned. */}
      <div
        ref={barRef}
        className="nf-clean fixed inset-x-0 bottom-0 z-40 transition-[transform,visibility] duration-300 ease-out md:hidden"
        style={{
          transform: barVisible ? "translateY(0)" : "translateY(110%)",
          visibility: barVisible ? "visible" : "hidden",
          pointerEvents: barVisible ? "auto" : "none",
        }}
        aria-hidden={!barVisible}
        data-buy-bar
      >
        <div className="rn-bar" data-single={soldOut ? "" : undefined} data-price-shown={priceOnScreen ? "" : undefined}>
          <p className="rn-bar__price">
            <span className="nc-sr">Price </span>
            <b>{piece.priceLabel}</b>
            <span>{selected.colour}</span>
          </p>
          {!soldOut && (
            <button type="button" onClick={handleBuyNow} disabled={cartLoading || buying} className={cleanButton({ size: "bar" })}>
              {buying ? "Opening…" : "Buy now"}
            </button>
          )}
          <button type="button" onClick={handleAddToCart} disabled={cartLoading || buying} className={cleanButton({ fill: "ink", size: "bar" })}>
            {soldOut ? "Pre-order" : inBag ? "View bag" : "Add to bag"}
          </button>
        </div>
      </div>

      <ImageLightbox
        images={photos}
        alts={alts}
        name={piece.name}
        open={lightboxOpen}
        initialIndex={lightboxIndex}
        onOpenChange={(open) => (open ? setLightboxOpen(true) : zoom.requestClose())}
      />
    </Frame>
  );
};

export default BaguetteBracelet;
