import { lazy, Suspense, useCallback, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { linesOf, Pic, Price, want } from "@/components/calm/bits";
import { likeOf } from "@/components/calm/goes";
import Head from "@/components/calm/Head";
import Page from "@/components/calm/Page";
import type { Piece } from "@/components/calm/types";
import { index, lightOf, readSaved, SAVED_ID, savedBook, savedText, useBook, type Book, type PageFile } from "@/components/calm/shop/catalogue";
import { itemOf, settled, useCalmCart } from "@/components/calm/shop/cart";
import { FILE_ID, useFile } from "@/components/calm/shop/files";
import { saidOf, useFilms } from "@/components/calm/shop/films";
import { othersOf, wayTo } from "@/components/calm/shop/go";
import { useUnready } from "@/components/calm/shop/Saved";
import { useFrame } from "@/components/calm/shop/useFrame";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import type { JewelPiece } from "@/data/jewellery";
import { useLiveJewellery } from "@/hooks/useLiveJewellery";
import { useViewContent } from "@/hooks/useViewContent";
import { absoluteUrl } from "@/lib/absoluteUrl";
import { cardCover } from "@/lib/cardCover";
import { clipText, fitTitle } from "@/lib/clipText";
import { colourOfVariant } from "@/lib/colourCards";
import { presentJewellery } from "@/lib/jewelleryPresentation";
import { captured } from "@/lib/newLook";
import { isPreviewPath } from "@/lib/preview";
import { OG_IMAGE_SIZE, shopifyOgImage } from "@/lib/shopifyImage";
import { withShopperTags } from "@/lib/shopperTags";
import { linkPlaced } from "@/lib/viewContent";

/*
  The page of a piece in the new look (components/calm), at /jewellery/<handle>.
  Its photographs and words come with its own small file; its price and what can
  be had of it are Shopify's. A piece that has no such file yet (one that came
  into the shop since the last ones were prepared, or has come in a new colour) is
  shown on the page the shop had before, and so is everything under /preview/.
*/
const Former = lazy(() => import("./JewelDetailNext"));
const FormerPage = ({ handle }: { handle?: string }) => (
  <>
    <Header />
    <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
      <Former key={handle} />
    </Suspense>
  </>
);

/* What the saved page knew of its piece, for its head: read once, by the page she landed on. */
const landed = readSaved<{ piece: JewelPiece }>("nf-piece")?.piece;
const PRICE_VALID_UNTIL = new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10);

/** What search engines and shared links are told of it, word for word as before. */
const About = ({ jewel, light, unready }: { jewel?: JewelPiece; light: Piece; unready: boolean }) => {
  const piece = presentJewellery(jewel);
  const canonical = `https://nairaflore.com/jewellery/${light.handle}`;
  const title = fitTitle(`${piece?.name ?? light.name} · Demi-Gold Jewellery`);
  const robots = unready ? "noindex" : "index, follow, max-image-preview:large";
  if (!piece)
    return (
      <Helmet>
        <title>{title}</title>
        <link rel="canonical" href={canonical} />
        <meta name="robots" content={robots} />
      </Helmet>
    );
  const image = absoluteUrl(shopifyOgImage(piece.image));
  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={`${piece.name}, ${clipText(piece.blurb, 130)}`} />
        <link rel="canonical" href={canonical} />
        <meta name="robots" content={robots} />
        <meta property="og:type" content="product" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={clipText(piece.blurb, 150)} />
        <meta property="og:image" content={image} />
        <meta property="og:image:secure_url" content={image} />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content={String(OG_IMAGE_SIZE)} />
        <meta property="og:image:height" content={String(OG_IMAGE_SIZE)} />
        <meta property="og:image:alt" content={piece.name} />
        <meta property="og:url" content={canonical} />
        <meta property="og:site_name" content="Naira Flore" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={clipText(piece.blurb, 150)} />
        <meta name="twitter:image" content={image} />
      </Helmet>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: piece.name,
          description: piece.blurb,
          brand: { "@type": "Brand", name: "Naira Flore" },
          category: piece.category,
          image: [piece.image],
          material: piece.materials,
          url: canonical,
          ...(piece.sku ? { sku: piece.sku } : {}),
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: piece.price,
            priceValidUntil: PRICE_VALID_UNTIL,
            availability: piece.availableForSale === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: "Naira Flore" },
            url: canonical,
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://nairaflore.com/" },
            { "@type": "ListItem", position: 2, name: "Jewellery", item: "https://nairaflore.com/jewellery" },
            { "@type": "ListItem", position: 3, name: piece.name, item: canonical },
          ],
        }}
      />
    </>
  );
};

/** The colour or metal its link asks for: by its name (?colour=silver), or by the number of a variant, as adverts do. A size stays hers to choose. */
const askedFor = (piece: Piece, params: URLSearchParams) => {
  const at = piece.choice?.findIndex((c) => c.name !== "Size") ?? -1;
  if (at < 0) return undefined;
  const colour = params.get("colour")?.trim().toLowerCase();
  if (colour) return piece.choice![at].of.find((o) => o.say.toLowerCase() === colour)?.say;
  const id = params.get("variant")?.trim();
  const key = id && Object.entries(piece.offers ?? {}).find(([, offer]) => offer.id.endsWith(`/${id}`))?.[0];
  return key ? key.split(" / ")[at] : undefined;
};

const PRESS = { src: index.press, ar: 0.32 };

const Own = ({ piece, book, file }: { piece: Piece; book: Book; file: PageFile | undefined }) => {
  const { handle } = piece;
  const navigate = useNavigate();
  const { state } = useLocation();
  const [params, setParams] = useSearchParams();
  const { jewellery, isLive, isLoading } = useLiveJewellery();
  const cart = useCalmCart(book);
  const { buyNow } = useCart();
  const { toggleItem, isWishlisted } = useWishlist();
  const jewel = (isLive ? jewellery : []).find((p) => p.handle === handle) ?? (landed?.handle === handle ? landed : undefined);

  const unready = useUnready(isLive) || (captured() && !file);

  /* It opens in the colour its link names. */
  const link = `${handle} ${params.get("colour") ?? ""} ${params.get("variant") ?? ""}`;
  const opened = useRef("");
  if (opened.current !== link) {
    opened.current = link;
    const say = askedFor(piece, params);
    if (say) want(piece, say);
  }

  const page = piece.family ?? handle;
  const family = useMemo(() => (piece.family ? book.all.filter((p) => p.family === piece.family) : [piece]), [book, piece]);
  const kin = useMemo(() => file?.kin ?? {}, [file]);
  const more = useMemo(() => {
    const like = likeOf(kin, book.find, piece).map((m) => m.whole).filter((p) => (p.family ?? p.handle) !== page);
    return [...new Set([...like, ...book.best.filter((p) => p.place === piece.place && (p.family ?? p.handle) !== page)])].slice(0, 8);
  }, [book, page]); // eslint-disable-line react-hooks/exhaustive-deps
  const said = useMemo(() => saidOf(piece), [page]); // eslint-disable-line react-hooks/exhaustive-deps
  const others = useMemo(() => othersOf(book), [book]);
  const films = useFilms(book, piece);

  /* Another colour that is a piece of its own: the same page, at the same spot. */
  const onColour = useCallback((p: Piece) => navigate(wayTo(p), { replace: true, state }), [navigate, state]);
  const frame = useFrame({ book, now: book.kindOf(handle), piece, onColour });
  /* The colour stays in the link, so the page can be shared as it is seen. */
  const onLook = useCallback(
    (_: Piece, say: string) => {
      const to = new URLSearchParams(params);
      to.delete("variant");
      to.set("colour", say.toLowerCase());
      setParams(to, { replace: true, state });
    },
    [params, setParams, state],
  );
  const { open } = frame;
  const onOpen = useCallback((p: Piece) => open(p), [open]);

  const [buying, setBuying] = useState(false);
  const onBuy = async (p: Piece) => {
    if (buying) return;
    setBuying(true);
    try {
      /* What is still on its way into her bag goes first. */
      if (await settled()) await buyNow(itemOf(p));
      else toast.error("Your bag is still being filled. Please try again in a moment.");
    } finally {
      setBuying(false);
    }
  };
  const onKeep = (p: Piece) => {
    const say = p.chosen;
    toggleItem({
      id: handle,
      name: jewel?.name ?? piece.name,
      price: `₹${p.price.toLocaleString("en-IN")}`,
      image: jewel ? cardCover(jewel) : (say && p.whole.thumb ? p.whole.thumb : piece.tile?.piece ?? "").split("#")[0],
      kind: "jewellery",
      variantId: p.variantId,
      amount: p.price,
    });
  };

  const colourLink = params.get("colour");
  const colourParam = colourLink ?? (jewel ? colourOfVariant(jewel, params.get("variant"))?.toLowerCase() : undefined) ?? null;
  useViewContent(jewel, colourParam, !!jewel && linkPlaced(jewel, params), isLive || !isLoading);

  return (
    <>
      <About jewel={jewel} light={piece} unready={unready} />
      {file ? (
        <Page
          key={page} piece={piece} family={family} model={index.model} kin={kin} find={book.find} cart={cart} asks={frame.asks} said={said} reels={films} press={PRESS} more={more} othersOf={others}
          ways={frame.ways} up={frame.up} trailed={frame.trailed} kept={isWishlisted(handle)} buying={buying}
          onColour={onColour} onLook={onLook} onKeep={onKeep} onOpen={onOpen} onMenu={frame.onMenu} onFind={frame.onFind} onHome={frame.onHome} onBag={frame.onBag} onBuy={onBuy}
        />
      ) : (
        /* Its file is on the way: what the list knew of it. */
        <div className="ca" aria-busy="true">
          <Head count={cart.lines.reduce((n, l) => n + l.quantity, 0)} ways={frame.ways} asks={frame.asks} onBag={frame.onBag} onMenu={frame.onMenu} onFind={frame.onFind} onHome={frame.onHome} />
          <main className="ca-soon">
            <Pic src={piece.tile?.piece} />
            <h1 className="ca-h">{linesOf(piece).name}</h1>
            <p className="ca-price">
              <Price piece={piece} />
            </p>
          </main>
        </div>
      )}
      {frame.menu}
      {captured() && isLive && file && jewel && (
        <>
          <script type="application/json" id="nf-piece" dangerouslySetInnerHTML={{ __html: savedText({ piece: withShopperTags(jewel), rating: null }) }} />
          <script type="application/json" id={FILE_ID} dangerouslySetInnerHTML={{ __html: savedText({ name: lightOf(handle)!.page, pieces: file.pieces, kin: file.kin }) }} />
          <script type="application/json" id={SAVED_ID} dangerouslySetInnerHTML={{ __html: savedBook(jewellery) }} />
        </>
      )}
    </>
  );
};

const CalmPiece = () => {
  const { handle = "" } = useParams();
  const { pathname } = useLocation();
  const file = useFile(handle);
  const book = useBook(file ?? null);
  const piece = book.find(handle);
  if (isPreviewPath(pathname) || !lightOf(handle) || !piece || piece.bare || file === null) return <FormerPage handle={handle} />;
  return <Own piece={piece} book={book} file={file} />;
};

export default CalmPiece;
