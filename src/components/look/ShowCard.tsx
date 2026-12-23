import { useEffect, useMemo, useRef, useState, type HTMLAttributes, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Heart, Plus } from "lucide-react";
import type { JewelPiece } from "@/data/jewellery";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { discountPercent } from "@/components/jewellery/JewelPriceTag";
import { cardCover, morePhotos } from "@/lib/cardCover";
import { colourCards, pieceHref } from "@/lib/colourCards";
import { CARD_PHOTO, calm, flyToBag, openWithMorph, tick, useStill } from "@/lib/showMotion";
import { stoneCrop, swatchFor } from "@/lib/stonePhoto";
import { TONES, markFill, materialOf, toneOf, toneOfValue, toneVars, type ToneKey } from "@/lib/tone";
import { cartLineFor, choiceNeeded, oneTapVariant } from "@/lib/variants";
import { preloadRouteFor } from "@/pageCode";
import Gem from "./Gem";

/*
  The shop card ("Showpiece", lib/look.ts), drawn for a phone first:

    - one card per piece. A piece sold in several metals or stones shows them
      as small marks under its price (look/Gem: a band, a pearl, a cut stone)
      with the colour's word beside them; a tap on one changes the photograph,
      the price and what Add puts in the bag, without leaving the grid;
    - a piece in one colour can be swiped through its next two photographs
      (never the size guide or the gift box). They are asked for only once a
      shopper starts to swipe, so the grid downloads nothing more than today;
    - the card takes the piece's own colour (lib/tone.ts): the line under its
      photograph, the gem, the Add chip once the piece is in the bag;
    - Add no longer opens the bag over the shop. The photograph travels to the
      bag in the header, the chip says "Added", and the offer dock at the foot
      of the page says what the next piece would earn;
    - opening a piece grows its photograph into the page's gallery.

  Every movement is left out for a shopper who asks for less motion.
*/
const cdn = (url: string, w: number) => {
  if (!url.includes("cdn.shopify.com")) return url;
  const [base, q] = url.split("?");
  const params = new URLSearchParams(q);
  params.set("width", String(w));
  return `${base}?${params.toString()}`;
};
const srcSet = (url: string) => [300, 400, 500, 700, 900].map((w) => `${cdn(url, w)} ${w}w`).join(", ");

/* The product page's code, asked for once when the shop has gone quiet, so
   the first piece a shopper opens is there at the tap (and its photograph can
   grow into it). Left alone for a shopper who has asked to save data. */
let pageAsked = false;
const askForPage = () => {
  if (pageAsked || typeof window === "undefined") return;
  pageAsked = true;
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
  const ask = () => preloadRouteFor("/jewellery/piece").catch(() => undefined);
  const idle = (window as Window & { requestIdleCallback?: (run: () => void, options?: { timeout: number }) => number }).requestIdleCallback;
  if (idle) idle(ask, { timeout: 4000 });
  else window.setTimeout(ask, 2500);
};

const jost = { fontFamily: "var(--nf-font-label)" } as const;
const editorial = { fontFamily: "var(--nf-font-editorial)" } as const;

/* One watcher for every card on the page: a card comes in as it is reached
   (`data-seen`, show.css). On the page a shopper lands on every card starts
   there, as the pre-built page had it (`data-still`, lib/showMotion); the ones
   still below the screen are then put back to wait for their turn. The mark is
   set on the element itself, so a card arriving redraws nothing. A card that
   waits is pale, never gone: a quick flick on a slow phone gets there before
   this does. */
const SEEN = "data-seen";
const waiting = new WeakMap<Element, () => void>();
let watcher: IntersectionObserver | null = null;
const watch = (el: Element, onReached: () => void) => {
  if (typeof IntersectionObserver === "undefined") {
    onReached();
    return () => {};
  }
  watcher ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          waiting.get(entry.target)?.();
          waiting.delete(entry.target);
          watcher?.unobserve(entry.target);
        } else if (entry.boundingClientRect.top >= window.innerHeight && !calm()) entry.target.removeAttribute(SEEN);
      }
    },
    { threshold: 0.06 },
  );
  waiting.set(el, onReached);
  watcher.observe(el);
  return () => {
    waiting.delete(el);
    watcher?.unobserve(el);
  };
};

/* A word that changes with the colour chosen fades in as it changes. Give it
   the word as its key. */
const Fade = (props: HTMLAttributes<HTMLSpanElement>) => <span {...props} data-still={useStill()} />;

const MOST_MARKS = 4;

/* The shop pages have the offer bar at their foot (look/OfferDock): it
   answers an Add, and the shopper stays in the grid. */
const barHere = () => document.querySelector("[data-offer-dock]") !== null;

type Props = { piece: JewelPiece; index?: number; bestseller?: boolean; prefer?: ToneKey | null };

const ShowCard = ({ piece, index = 0, bestseller = false, prefer = null }: Props) => {
  const navigate = useNavigate();
  const { addItem, setDrawerOpen, isLoading: cartLoading } = useCart();
  const { toggleItem, isWishlisted } = useWishlist();
  const cardRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);
  const still = useStill();
  const [phase, setPhase] = useState<"idle" | "adding" | "added">("idle");
  const [tapped, setTapped] = useState<number | null>(null);
  const [under, setUnder] = useState<string | null>(null);
  const [popped, setPopped] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);
  const moreRefs = useRef<(HTMLImageElement | null)[]>([]);
  const [slide, setSlide] = useState(0);
  const [swiped, setSwiped] = useState(false);

  /* The colours this card offers: the piece's own colour cards (a photo, a
     price and a variant each), or the piece alone. A card that already stands
     for one colour (a rail elsewhere on the site) offers only that one. */
  const colours = useMemo(() => {
    if (piece.colour) return [piece];
    const cards = colourCards([piece]);
    return cards.length > 1 && cards.every((card) => card.colour) ? cards : [piece];
  }, [piece]);
  /* The card opens on the colour being shopped (the rail), else on the first
     colour that can be bought: a sold-out stone never leads a piece that has
     others in stock. */
  const preferred = prefer ? colours.findIndex((card) => card.colour && toneOfValue(card.colour.value) === prefer) : -1;
  const buyable = colours.findIndex((card) => card.availableForSale !== false);
  useEffect(() => setTapped(null), [prefer]);
  const pick = Math.min(colours.length - 1, tapped ?? (preferred >= 0 ? preferred : Math.max(0, buyable)));
  const shown = colours[pick];

  /* The word for each colour is the colour (lib/tone.ts), the same word the
     colour row above the grid uses: "Green", never the stone a listing is
     named after (the stones are cubic zirconia). Two colours of one piece
     that would share a word keep the listing's own, so they can be told
     apart. */
  const words = useMemo(() => {
    const keys = colours.map((card) => (card.colour ? toneOfValue(card.colour.value) : null));
    return colours.map((card, i) => {
      const key = keys[i];
      return key && keys.filter((other) => other === key).length === 1 ? TONES[key].label : (card.colour?.value ?? "");
    });
  }, [colours]);
  /* A phone's card has room for four marks and the word beside them. A piece
     in more colours shows four and says how many more it comes in (all of
     them are on its page); the colour on show is always one of the four. */
  const marks = useMemo(() => {
    const all = colours.map((_, i) => i);
    if (all.length <= MOST_MARKS) return all;
    const first = all.slice(0, MOST_MARKS);
    if (pick >= MOST_MARKS) first[MOST_MARKS - 1] = pick;
    return first;
  }, [colours, pick]);
  const unseen = colours.length - marks.length;

  const tone = toneOf(shown);
  const photo = cardCover(shown);
  const href = pieceHref(shown);
  const label = shown.colour ? `${piece.name} in ${words[pick]}` : piece.name;
  const off = discountPercent(shown);
  const soldOut = shown.availableForSale === false;
  const need = choiceNeeded(piece);
  const saved = isWishlisted(piece.handle);
  const tagText = soldOut ? "Sold out" : piece.tag === "NEW" ? "New" : bestseller ? "Bestseller" : null;
  /* A piece in one colour swipes through its next photographs; a piece in
     several changes its photograph by its gems instead. */
  const more = useMemo(() => (colours.length === 1 && !piece.colour ? morePhotos(piece, photo) : []), [colours, piece, photo]);
  const onSwipe = () => {
    const strip = stripRef.current;
    if (!strip) return;
    if (!swiped) setSwiped(true);
    const at = Math.max(0, Math.min(more.length, Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth))));
    if (at !== slide) setSlide(at);
  };
  /* The photograph on show: what goes to the bag, and what grows into the page. */
  const showing = () => (slide > 0 ? moreRefs.current[slide - 1] : null) ?? photoRef.current;

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    return watch(el, () => {
      el.setAttribute(SEEN, "");
      askForPage();
    });
  }, []);

  useEffect(() => {
    if (phase !== "added") return;
    const back = window.setTimeout(() => setPhase("idle"), 2000);
    return () => window.clearTimeout(back);
  }, [phase]);

  const choose = (next: number) => {
    if (next === pick) return;
    setUnder(photo);
    setTapped(next);
    tick(6);
  };

  const add = async () => {
    if (phase === "adding") return;
    setPhase("adding");
    /* A page with no offer bar (home, Gifting, an edit) opens the bag at the
       tap, as its cards always have: nothing else there would say what the bag
       holds, or lead to it. */
    const stay = barHere();
    if (!stay) setDrawerOpen(true);
    let url: string | null = null;
    try {
      url = await addItem(cartLineFor(shown, oneTapVariant(shown, shown.colour ? { [shown.colour.option]: shown.colour.value } : {})));
    } finally {
      /* A failed add is said by the bag's own message; the chip goes back. */
      setPhase(url ? "added" : "idle");
    }
    if (url && stay) flyToBag(showing(), tone.fill);
  };

  const save = (event: MouseEvent) => {
    event.stopPropagation();
    if (!saved) setPopped(true);
    toggleItem({ id: piece.handle, name: piece.name, price: shown.priceLabel, image: photo, kind: "jewellery", variantId: shown.variantId, amount: shown.price });
  };

  /* The page's code is asked for at the touch, so it is here by the tap. */
  const path = `/jewellery/${piece.handle}`;
  const warm = () => preloadRouteFor(path).catch(() => undefined);
  const open = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const img = showing();
    const src = img?.currentSrc || img?.src;
    openWithMorph(img, () => navigate(href, { state: src ? { [CARD_PHOTO]: src } : undefined }), warm());
  };

  return (
    <article
      ref={cardRef}
      className="sp-card jewel-shop-card flex h-full flex-col"
      data-look-card="c"
      /* How it starts; the watcher above sets it from here on. */
      data-seen={still}
      data-tone={tone.key}
      style={{ ...toneVars(tone), ["--sp-d" as string]: `${(index % 2) * 70}ms` }}
    >
      <div className="relative">
        <Link to={href} aria-label={`View ${label}`} className="sp-photo block w-full" onClick={open} onPointerDown={warm}>
          <div className="relative aspect-square w-full overflow-hidden bg-nf-ivory-deep">
            <div ref={stripRef} className={more.length ? "sp-strip" : "absolute inset-0"} onScroll={more.length ? onSwipe : undefined}>
              <div className="sp-slide">
                {under && under !== photo && (
                  <img src={cdn(under, 500)} srcSet={srcSet(under)} sizes="(max-width: 1023px) 50vw, 25vw" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-center" />
                )}
                <img
                  key={photo}
                  ref={photoRef}
                  src={cdn(photo, 500)}
                  srcSet={srcSet(photo)}
                  sizes="(max-width: 1023px) 50vw, 25vw"
                  alt={label}
                  loading={index < 4 ? "eager" : "lazy"}
                  fetchPriority={index < 2 ? "high" : "auto"}
                  decoding="async"
                  width={800}
                  height={800}
                  /* A new colour's photograph fades in over the last one once it
                     has arrived, so the frame is never empty between the two. */
                  data-swap={under && under !== photo ? "" : undefined}
                  onLoad={(event) => event.currentTarget.setAttribute("data-in", "")}
                  onError={() => setUnder(null)}
                  onAnimationEnd={() => setUnder(null)}
                  className={`sp-photo__img absolute inset-0 h-full w-full object-cover object-center ${soldOut ? "opacity-70" : ""}`}
                />
              </div>
              {more.map((url, i) => (
                <div key={url} className="sp-slide">
                  {/* Asked for at the first sideways movement, not before. */}
                  {swiped && (
                    <img
                      ref={(el) => {
                        moreRefs.current[i] = el;
                      }}
                      src={cdn(url, 500)}
                      srcSet={srcSet(url)}
                      sizes="(max-width: 1023px) 50vw, 25vw"
                      alt=""
                      decoding="async"
                      width={800}
                      height={800}
                      data-swap=""
                      onLoad={(event) => event.currentTarget.setAttribute("data-in", "")}
                      className={`sp-photo__img absolute inset-0 h-full w-full object-cover object-center ${soldOut ? "opacity-70" : ""}`}
                    />
                  )}
                </div>
              ))}
            </div>
            {tagText && (
              <span className="pointer-events-none absolute left-2 top-2 bg-nf-ivory/95 px-1.5 indent-[0.1em] text-[11px] leading-5 tracking-[0.1em] text-nf-ink/85" style={jost}>
                {tagText.toUpperCase()}
              </span>
            )}
          </div>
        </Link>
        <button
          type="button"
          onClick={save}
          onAnimationEnd={() => setPopped(false)}
          aria-label={saved ? `Remove ${piece.name} from wishlist` : `Add ${piece.name} to wishlist`}
          aria-pressed={saved}
          data-pop={popped ? "" : undefined}
          className="sp-heart absolute right-0 top-0 z-10 flex h-11 w-11 items-center justify-center"
        >
          {/* On its own small ground, as the tag is, so it reads on a dark
              photograph as well as a pale one. */}
          <span className={`sp-heart__plate transition-colors duration-200 ${saved ? "text-[color:var(--tn-deep)]" : "text-nf-ink"}`}>
            <Heart size={16} strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
          </span>
        </button>
        {!soldOut &&
          (need ? (
            <Link to={href} aria-label={`Choose a ${need} for ${label}`} onClick={open} onPointerDown={warm} className="absolute bottom-0 right-0 z-10 flex h-11 items-end justify-end p-2">
              <span className="sp-add" style={jost}>
                <Plus size={13} strokeWidth={1.8} aria-hidden="true" />
                {need.toUpperCase()}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={add}
              disabled={phase === "adding" || cartLoading}
              aria-label={phase === "added" ? `${label} is in your bag. Add another` : `Add ${label} to bag`}
              className="sp-addbtn absolute bottom-0 right-0 z-10 flex h-11 items-end justify-end p-2"
            >
              <span className="sp-add" data-phase={phase} style={jost}>
                {phase === "added" ? <Check size={13} strokeWidth={1.8} aria-hidden="true" /> : <Plus size={13} strokeWidth={1.8} aria-hidden="true" />}
                {phase === "added" ? "ADDED" : "ADD"}
              </span>
            </button>
          ))}
        {/* The piece's own colour, drawn under its photograph as it arrives;
            in parts, one for each photograph, where there are more to swipe to. */}
        <span aria-hidden="true" className="sp-line" data-parts={more.length ? more.length + 1 : undefined}>
          {more.length > 0 && [photo, ...more].map((url, i) => <i key={url} data-on={i === slide ? "" : undefined} />)}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-3 pt-2.5">
        <h3 className="line-clamp-2 text-[17px] font-medium leading-[21px] text-nf-ink lg:text-[20px] lg:leading-6" style={editorial}>
          <Link to={href} onClick={open} onPointerDown={warm} className="underline-offset-4 hover:underline">
            {piece.name}
          </Link>
        </h3>
        <p className="flex flex-wrap items-baseline gap-x-1.5 pt-0.5" style={{ ...jost, fontVariantNumeric: "tabular-nums" }}>
          <Fade key={shown.priceLabel} className="sp-price text-[14px] font-medium leading-5 text-nf-ink lg:text-[15px]">
            {shown.priceLabel}
          </Fade>
          {off > 0 && (
            <>
              <span className="text-[12px] leading-5 text-[#625D59] line-through">{shown.compareAtLabel}</span>
              <span className="text-[12px] leading-5 text-[#876629]">{off}% off</span>
            </>
          )}
        </p>
        {colours.length > 1 && (
          /* The first mark stands on the words' own left edge: the row is
             drawn back by the space a mark's button keeps round it. The colour's
             word is there whole or not at all: where it does not fit it drops to
             a second line, and only one line is on show. */
          <div className={`-mb-2 -mt-1.5 flex max-h-11 flex-wrap content-start items-center overflow-hidden ${marks.length > 3 ? "-ml-1.5" : "-ml-2"}`} role="group" aria-label={`${piece.name}: ${shown.colour?.option.toLowerCase() ?? "colour"}`}>
            {marks.map((i) => {
              const value = colours[i].colour!.value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => choose(i)}
                  aria-pressed={i === pick}
                  aria-label={`${piece.name} in ${words[i]}`}
                  className={`sp-gem flex h-11 flex-none items-center justify-center ${marks.length > 3 ? "w-8" : "w-9"}`}
                >
                  <Gem kind={materialOf(toneOfValue(value))} fill={markFill(value)} photo={stoneCrop(colours[i].image) ?? swatchFor(value)} on={i === pick} />
                </button>
              );
            })}
            {unseen > 0 ? (
              <Link
                to={href}
                onClick={open}
                onPointerDown={warm}
                aria-label={`${piece.name}: ${unseen} more ${unseen === 1 ? "colour" : "colours"}`}
                className="flex h-11 flex-none items-center px-1.5 text-[12px] leading-4 text-[#625D59]"
                style={{ ...jost, fontVariantNumeric: "tabular-nums" }}
              >
                +{unseen}
              </Link>
            ) : (
              <Fade key={words[pick]} className="sp-gemname ml-0.5 flex-none whitespace-nowrap text-[12px] leading-4 text-[#625D59]" style={jost}>
                {words[pick]}
              </Fade>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export default ShowCard;
