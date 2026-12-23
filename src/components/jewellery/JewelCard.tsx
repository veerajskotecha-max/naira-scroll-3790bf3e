import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { JewelPiece } from "@/data/jewellery";
import { cardCover } from "@/lib/cardCover";

/* Shopify CDN images ship at their upload size; asking the CDN for a
   grid-sized render keeps packshots crisp on retina without the weight. */
const cdn = (url: string, w: number) => {
  if (!url.includes("cdn.shopify.com")) return url;
  const [base, q] = url.split("?");
  const params = new URLSearchParams(q);
  params.set("width", String(w));
  return `${base}?${params.toString()}`;
};

import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { Heart, Plus } from "lucide-react";
import JewelPriceTag, { discountPercent } from "@/components/jewellery/JewelPriceTag";
import { cartLineFor, choiceNeeded, oneTapVariant } from "@/lib/variants";
import { colourOption, pieceHref } from "@/lib/colourCards";
import { swatchOf } from "@/lib/swatch";
import { useLook } from "@/lib/look";
import type { ToneKey } from "@/lib/tone";
import ShowCard from "@/components/look/ShowCard";

import JewelQuickView from "@/components/jewellery/JewelQuickView";


/* NOTE, deliberate: --font-cormorant is defined nowhere, so this whole
   declaration is invalid at computed-value time and these headings inherit
   the app sans. That inherited look is the approved pixel output; do NOT
   swap this to var(--nf-font-display) without a reviewed visual pass.
   See docs/design-tokens.md, "The display-font landmine". */
const velista = { fontFamily: "var(--font-cormorant), 'Velista', Georgia, serif" } as const;

const jost = { fontFamily: "var(--nf-font-label)" } as const;
const editorial = { fontFamily: "var(--nf-font-editorial)" } as const;

/* A demi-gold jewellery product card: photoreal packshot with a 3D
   cursor-tilt + glass sheen, a tag, price, a WhatsApp
   enquiry, and a click-to-open quick-view (PDP-lite) modal. */
const JewelCard = ({ piece, index = 0, bestseller = false, prefer = null }: { piece: JewelPiece; index?: number; bestseller?: boolean; prefer?: ToneKey | null }) => {
  const tiltRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [buying, setBuying] = useState(false);
  const look = useLook();
  const { addItem, buyNow, setDrawerOpen, isLoading: cartLoading } = useCart();
  const { toggleItem, isWishlisted } = useWishlist();
  const saved = isWishlisted(piece.handle);
  const off = discountPercent(piece);
  /* One settled frame per piece — no hover swap, no timed flip. A grid of
     still, consistently framed studio packshots reads calmer and more
     luxurious than tiles that flicker between angles. Worn shots are kept
     only when a piece has no clean packshot (necklaces/bracelets shot on
     model), so scale is still communicated. */
  const frontImg = cardCover(piece);
  /* A card for one colour of a piece opens its page on that colour. */
  const href = pieceHref(piece);
  const shown = piece.colour ? `${piece.name} in ${piece.colour.value}` : piece.name;


  const zircone = piece.handle.startsWith("zircone");
  /* Adjustability is fit, not inventory: Shopify remains the stock authority. */
  const soldOut = piece.availableForSale === false;


  const toggleWishlist = (e: React.MouseEvent) => {
    /* No preventDefault: the button is outside the card's link now, so there
       is no navigation to suppress. stopPropagation stays as cheap insurance
       against a handler being added to the card wrapper later. */
    e.stopPropagation();
    toggleItem({ id: piece.handle, name: piece.name, price: piece.priceLabel, image: frontImg, kind: "jewellery", variantId: piece.variantId, amount: piece.price });
  };

  const cartItem = () => ({
    id: piece.handle,
    variantId: piece.variantId,
    name: piece.name,
    price: piece.price,
    priceLabel: piece.priceLabel,
    currencyCode: "INR" as const,
    image: frontImg,
  });

  /* Straight to Shopify's secure checkout with this piece in the cart. */
  const handleBuyNow = async () => {
    setBuying(true);
    try {
      await buyNow(cartItem());
    } finally {
      setBuying(false);
    }
  };

  /* Shopify-backed cart add: real variant, real cart. A piece sold in metals
     or stones goes in as pictured; one that needs a size or a month is chosen
     on its own page (the button says so), never added in a choice nobody made. */
  const need = choiceNeeded(piece);
  /* The bag opens at the tap, the piece shown on its way in; a failed add is
     said there, so it no longer opens on an unexplained empty bag. */
  const handleAdd = async () => {
    setAdding(true);
    setDrawerOpen(true);
    try {
      await addItem(cartLineFor(piece, oneTapVariant(piece, piece.colour ? { [piece.colour.option]: piece.colour.value } : {})));
    } finally {
      setAdding(false);
    }
  };


  useEffect(() => {
    const el = tiltRef.current;
    const sheen = sheenRef.current;
    if (!el || !sheen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${px * 9}deg) rotateX(${-py * 9}deg) scale(1.03)`;
      sheen.style.opacity = "1";
      sheen.style.background = `radial-gradient(380px circle at ${(px + 0.5) * 100}% ${(py + 0.5) * 100}%, rgba(255,255,255,0.5), rgba(255,255,255,0) 55%)`;
    };
    const reset = () => {
      el.style.transform = "perspective(900px) rotateY(0) rotateX(0) scale(1)";
      sheen.style.opacity = "0";
    };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", reset);
    return () => { el.removeEventListener("mousemove", onMove); el.removeEventListener("mouseleave", reset); };
  }, []);

  /* The timed "greet turn" and the hover image swap were removed: a still
     grid reads as considered, a flickering one as unstable. */

  /* "Showpiece", the shop's look (lib/look.ts), has a card of its own, with the
     piece's colours as swatches and the motion of an Add (look/ShowCard). */
  if (look === "c") return <ShowCard piece={piece} index={index} bestseller={bestseller} prefer={prefer} />;

  /* The two looks shown before it and not chosen (?look=a, ?look=b). Both give the
     photograph the card: no shadow, no frame, no badge stack, the saving said
     once in the price line, and one quiet way into the bag.
       a, "Quiet":   photos edge to edge, name and price in small Jost at the
                     left, a plus on the photo's corner.
       b, "Atelier": a little air round each photo, the name in the serif,
                     centred, and the words "Add to bag" as an underlined link.
     The heart and the add control stay siblings of the link, never inside it. */
  if (look !== "now") {
    const quiet = look === "a";
    const tagText = soldOut ? "Sold out" : piece.tag === "NEW" ? "New" : bestseller ? "Bestseller" : null;
    const option = colourOption(piece);
    const dots = (option?.values ?? []).map((value) => ({ value, fill: swatchOf(value) })).filter((d) => d.fill);
    return (
      <article className="jewel-shop-card group flex h-full flex-col" data-look-card={look} style={{ ["--i" as string]: index }}>
        <div className="relative">
          <Link to={href} aria-label={`View ${shown}`} className="block w-full">
            <div className="relative aspect-square w-full overflow-hidden bg-nf-ivory-deep">
              <img
                src={cdn(frontImg, 500)}
                srcSet={`${cdn(frontImg, 300)} 300w, ${cdn(frontImg, 400)} 400w, ${cdn(frontImg, 500)} 500w, ${cdn(frontImg, 700)} 700w, ${cdn(frontImg, 900)} 900w`}
                sizes={quiet ? "(max-width: 1023px) 50vw, 25vw" : "(max-width: 1023px) 46vw, 400px"}
                alt={shown}
                loading={index < 4 ? "eager" : "lazy"}
                fetchPriority={index < 2 ? "high" : "auto"}
                decoding="async"
                width={800}
                height={800}
                className={`absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] ${soldOut ? "opacity-70" : ""}`}
              />
              {tagText && (
                <span className="pointer-events-none absolute left-2 top-2 bg-nf-ivory/95 px-1.5 text-[11px] leading-5 tracking-[0.1em] text-nf-ink/85" style={jost}>
                  {tagText.toUpperCase()}
                </span>
              )}
            </div>
          </Link>
          <button
            type="button"
            onClick={toggleWishlist}
            aria-label={saved ? `Remove ${piece.name} from wishlist` : `Add ${piece.name} to wishlist`}
            aria-pressed={saved}
            className={`absolute right-0 top-0 z-10 flex h-11 w-11 items-center justify-center transition-colors duration-200 ${
              saved ? "text-nf-gold-deep" : "text-nf-ink/60 hover:text-nf-ink"
            }`}
          >
            <Heart size={17} strokeWidth={1.4} fill={saved ? "currentColor" : "none"} />
          </button>
          {quiet &&
            !soldOut &&
            (need ? (
              <Link
                to={href}
                aria-label={`Choose a ${need} for ${shown}`}
                className="absolute bottom-0 right-0 z-10 flex h-11 items-end justify-end p-1.5"
              >
                <span className="inline-flex h-[30px] items-center gap-1 bg-nf-ivory/95 px-2 text-[11px] tracking-[0.1em] text-nf-ink" style={jost}>
                  <Plus size={13} strokeWidth={1.4} aria-hidden="true" />
                  {need.toUpperCase()}
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                disabled={adding || cartLoading}
                aria-label={`Add ${shown} to bag`}
                className="absolute bottom-0 right-0 z-10 flex h-11 items-end justify-end p-1.5 disabled:opacity-60"
              >
                {/* A plus with its word: a bare icon on a photograph is missed. */}
                <span className="inline-flex h-[30px] items-center gap-1 bg-nf-ivory/95 px-2 text-[11px] tracking-[0.1em] text-nf-ink transition-colors duration-200 group-hover:bg-nf-ink group-hover:text-nf-ivory" style={jost}>
                  <Plus size={13} strokeWidth={1.4} aria-hidden="true" />
                  ADD
                </span>
              </button>
            ))}
        </div>

        <div className={quiet ? "flex flex-1 flex-col px-2 pt-2" : "flex flex-1 flex-col items-center px-1 pt-3 text-center"}>
          <h3
            className={
              quiet
                ? "line-clamp-2 text-[13px] leading-[18px] text-nf-ink lg:text-[14px] lg:leading-5"
                : "line-clamp-2 min-h-[42px] text-[17px] font-medium leading-[21px] text-nf-ink lg:min-h-[48px] lg:text-[20px] lg:leading-6"
            }
            style={quiet ? jost : editorial}
          >
            <Link to={href} className="underline-offset-4 hover:underline">
              {piece.name}
            </Link>
          </h3>
          <p
            className={`flex flex-wrap items-baseline gap-x-1.5 pt-0.5 ${quiet ? "" : "justify-center"}`}
            style={{ ...jost, fontVariantNumeric: "tabular-nums" }}
          >
            <span className="text-[14px] font-medium leading-5 text-nf-ink lg:text-[15px]">{piece.priceLabel}</span>
            {off > 0 && (
              <>
                <span className="text-[12px] leading-5 text-[#625D59] line-through">{piece.compareAtLabel}</span>
                <span className="text-[12px] leading-5 text-[#876629]">{off}% off</span>
              </>
            )}
          </p>
          {/* The stones or metals a piece comes in, the card's own outlined
              and named. Not buttons: each colour has its own card. */}
          {(dots.length > 1 || piece.colour) && (
            <p className={`mt-1 flex items-center gap-[5px] ${quiet ? "" : "justify-center"}`}>
              {(dots.length > 1 ? dots : []).map((d) => (
                <span
                  key={d.value}
                  aria-hidden="true"
                  className={`h-[9px] w-[9px] border border-nf-ink/15 ${
                    piece.colour?.value === d.value ? "outline outline-1 outline-offset-[1.5px] outline-nf-ink/70" : ""
                  }`}
                  style={{ background: d.fill }}
                />
              ))}
              {piece.colour && (
                <span className="ml-0.5 text-[11.5px] leading-4 text-[#625D59]" style={jost}>
                  {piece.colour.value}
                </span>
              )}
              {dots.length > 1 && <span className="sr-only">. Comes in {dots.map((d) => d.value).join(", ")}</span>}
            </p>
          )}
          {/* A sold-out piece says so once, on its photograph. */}
          {!quiet &&
            !soldOut &&
            (need ? (
              <Link
                to={href}
                aria-label={`Choose a ${need} for ${shown}`}
                className="mt-auto inline-flex min-h-[44px] items-center text-[11px] tracking-[0.16em] text-nf-ink"
                style={jost}
              >
                <span className="border-b border-nf-ink/35 pb-1">{`CHOOSE ${need.toUpperCase()}`}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                disabled={adding || cartLoading}
                className="mt-auto inline-flex min-h-[44px] items-center text-[11px] tracking-[0.16em] text-nf-ink disabled:opacity-50"
                style={jost}
              >
                <span className="border-b border-nf-ink/35 pb-1">{adding ? "ADDING…" : "ADD TO BAG"}</span>
              </button>
            ))}
        </div>
      </article>
    );
  }




  return (
    <article className="jewel-shop-card group flex h-full flex-col" style={{ ["--i" as string]: index }}>
      {/* The wishlist heart is a SIBLING of this link, not a child of it.

          It used to sit inside the <a>, which is invalid HTML — an anchor may
          not contain interactive content — and it showed on a phone: the tap
          landed in the anchor's activation path as well as the button's, so it
          took a preventDefault to stop the card navigating, and the card still
          played its active:scale press as though the tile itself had been
          tapped. Saving a piece and opening it are different intentions and
          must not share a target.

          This wrapper only exists to give the heart something to position
          against now that it is outside the tilting image. That is also why it
          no longer tilts with the image on hover, which is the better of the
          two behaviours for a control you are trying to hit. */}
      <div className="relative">
      <Link
        to={href}
        aria-label={`View ${shown}`}
        className="block w-full text-left transition-transform duration-200 active:scale-[0.97]"
      >
        <div
          ref={tiltRef}
          className="relative aspect-square w-full overflow-hidden bg-nf-ivory-deep shadow-nf-card transition-transform duration-500 ease-out will-change-transform"
          style={{ transform: "perspective(900px)" }}
        >
          <img
            src={cdn(frontImg, 500)}
            /* A tile is ~190 CSS px on a phone. Offering 300/400/500 as well as
               the retina sizes keeps the grid from pulling 800–1100px renders
               for a thumbnail — the single biggest weight saving on mobile. */
            srcSet={`${cdn(frontImg, 300)} 300w, ${cdn(frontImg, 400)} 400w, ${cdn(frontImg, 500)} 500w, ${cdn(frontImg, 700)} 700w, ${cdn(frontImg, 900)} 900w`}
            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 32vw, 300px"
            alt={shown}
            /* Only the first screen of tiles loads eagerly. */
            loading={index < 4 ? "eager" : "lazy"}
            fetchPriority={index < 2 ? "high" : "auto"}
            decoding="async"
            width={800}
            height={800}
            /* Every tile uses the exact same square frame and centre crop so a
               scrolling grid never staggers or shows differently sized pieces. */
            className="jc-front absolute inset-0 h-full w-full object-cover object-center transition-transform duration-600 ease-out group-hover:scale-[1.04]"
          />



          {zircone && (
            <span aria-hidden className="pointer-events-none absolute inset-0">
              <svg className="absolute left-[20%] top-[22%] opacity-40" width="15" height="15" viewBox="0 0 20 20"><path d="M10 0 Q11 8.5 20 10 Q11 11.5 10 20 Q9 11.5 0 10 Q9 8.5 10 0 Z" fill="var(--nf-accent)" /></svg>
              <svg className="absolute right-[24%] top-[40%] opacity-30" width="10" height="10" viewBox="0 0 20 20"><path d="M10 0 Q11 8.5 20 10 Q11 11.5 10 20 Q9 11.5 0 10 Q9 8.5 10 0 Z" fill="var(--nf-accent)" /></svg>
              <svg className="absolute bottom-[26%] left-[34%] opacity-35" width="12" height="12" viewBox="0 0 20 20"><path d="M10 0 Q11 8.5 20 10 Q11 11.5 10 20 Q9 11.5 0 10 Q9 8.5 10 0 Z" fill="var(--nf-accent)" /></svg>
            </span>
          )}
          <div ref={sheenRef} aria-hidden className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300" />
          {bestseller && !soldOut && (
            <span className="pointer-events-none absolute bottom-3 left-3 border border-nf-ink/10 bg-nf-ivory/95 px-2 py-1 text-[10px] leading-4 text-nf-ink/70 sm:bottom-4 sm:left-4" style={jost}>
              Bestseller
            </span>
          )}
          {piece.tag && piece.tag !== "BESTSELLER" && (
            <span
              className={`absolute left-3 top-3 border bg-nf-ivory/95 px-2.5 py-1 text-[8.5px] tracking-nf-24 sm:left-4 sm:top-4 sm:px-3 sm:text-[9px] sm:tracking-nf-30 ${
                piece.tag === "NEW" || piece.tag === "BESTSELLER"
                  ? "border-nf-gold text-nf-gold-shadow"
                  : "border-nf-ink/15 text-nf-ink/60"
              }`}
              style={jost}
            >
              {piece.tag}
            </span>
          )}
          {soldOut && (
            <span
              className="absolute right-3 top-3 bg-nf-ink px-2.5 py-1 text-[8.5px] tracking-nf-20 text-nf-ivory sm:right-4 sm:top-4 sm:px-3 sm:text-[9px]"
              style={jost}
            >
              SOLD OUT
            </span>
          )}
          {off > 0 && !soldOut && (
            <span
              className="absolute right-3 top-3 bg-nf-gold-deep px-2.5 py-1 text-[8.5px] tracking-nf-20 text-nf-ivory sm:right-4 sm:top-4 sm:px-3 sm:text-[9px]"
              style={jost}
            >
              {off}% OFF
            </span>
          )}

          <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 translate-y-2 bg-nf-ivory/90 px-5 py-2 text-[10px] tracking-nf-30 text-nf-ink opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100" style={jost}>
            VIEW DETAILS
          </span>
          <span className="pointer-events-none absolute inset-0 border border-nf-gold/0 transition-colors duration-500 group-hover:border-nf-gold/60" />
        </div>
      </Link>
          {/* Wishlist heart — saving a piece must never navigate away. */}
          <button
            type="button"
            onClick={toggleWishlist}
            aria-label={saved ? `Remove ${piece.name} from wishlist` : `Add ${piece.name} to wishlist`}
            aria-pressed={saved}
            className={`press-scale absolute bottom-3 right-3 z-10 flex h-11 w-11 items-center justify-center border bg-nf-ivory/92 transition-colors duration-200 sm:bottom-4 sm:right-4 ${
              saved ? "border-nf-gold text-nf-gold-deep" : "border-nf-ink/15 text-nf-ink/55 hover:border-nf-ink/50 hover:text-nf-ink"
            }`}
          >
            <Heart size={15} strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
          </button>
      </div>

      <div className="flex flex-1 flex-col items-center px-1 pt-4 text-center sm:pt-5">
        <p className="text-[9px] tracking-nf-32 text-nf-gold-deep sm:text-[10px] sm:tracking-nf-34" style={jost}>
          {piece.category.toUpperCase()}
          {piece.colour && ` · ${piece.colour.value.toUpperCase()}`}
        </p>
        {/* Two-line clamp keeps every card in a row the same height, so the
            price and CTAs line up across the grid instead of staggering. */}
        <h3
          className="mt-1.5 line-clamp-2 h-[2.4em] overflow-hidden text-[18px] leading-[1.2] text-nf-ink sm:mt-2 sm:text-[24px] md:text-[26px]"
          style={velista}
        >
          <Link to={href} className="hover:underline underline-offset-4">{piece.name}</Link>
        </h3>
        {/* Price: the single most-scanned element on a grid card, so it reads
            at title weight in ink, with the MRP struck through beside it. */}
        {/* Fixed-height price row: with or without a struck-through MRP every
            tile keeps the same height, so rows never stagger while scrolling. */}
        <div className="mt-2 flex min-h-[30px] w-full items-center justify-center sm:mt-2.5 sm:min-h-[34px]">
          <JewelPriceTag piece={piece} />
        </div>
        {/* Pre-order / delivery wording lives on the product page only. */}

        <div className="mt-auto flex w-full flex-col items-center gap-2 pt-3">

          {need && !soldOut ? (
            <Link
              to={href}
              aria-label={`Choose a ${need} for ${shown}`}
              className="press-scale inline-flex min-h-[44px] w-full items-center justify-center border border-nf-ink bg-nf-ink px-5 text-[9.5px] tracking-nf-25 text-nf-ivory transition-opacity hover:opacity-90 sm:text-[10.5px] sm:tracking-nf-30"
              style={jost}
            >
              {`CHOOSE ${need.toUpperCase()}`}
            </Link>
          ) : (
            <button
              onClick={handleAdd}
              disabled={soldOut || adding || cartLoading}
              className="press-scale inline-flex min-h-[44px] w-full items-center justify-center border border-nf-ink bg-nf-ink px-5 text-[9.5px] tracking-nf-25 text-nf-ivory transition-opacity hover:opacity-90 disabled:opacity-60 sm:text-[10.5px] sm:tracking-nf-30"
              style={jost}
            >
              {soldOut ? "SOLD OUT" : adding ? "ADDING…" : "ADD TO CART"}
            </button>
          )}
        </div>

      </div>


      <JewelQuickView piece={piece} open={open} onOpenChange={setOpen} />
    </article>
  );
};

export default JewelCard;
