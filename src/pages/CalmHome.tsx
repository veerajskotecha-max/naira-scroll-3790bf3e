import { lazy, Suspense, useCallback, useMemo } from "react";
import founder from "@/assets/about-founder.webp";
import type { Kind } from "@/components/calm/All";
import Home, { type Shot } from "@/components/calm/Home";
import type { Piece } from "@/components/calm/types";
import { index, SAVED_ID, savedBook, useBook } from "@/components/calm/shop/catalogue";
import { useCalmCart } from "@/components/calm/shop/cart";
import { said, useFilms } from "@/components/calm/shop/films";
import { GUIDES, Links, Read } from "@/components/calm/shop/Reads";
import { useFrame } from "@/components/calm/shop/useFrame";
import PageSEO from "@/components/PageSEO";
import { menuEdits, menuOccasions, popularSearches } from "@/data/navigation";
import { organizationLd } from "@/data/siteMeta";
import { useLiveJewellery } from "@/hooks/useLiveJewellery";
import { captured } from "@/lib/newLook";

/*
  The home page in the new look (components/calm). Its photographs are the
  shop's own, taken on white linen; what stands on it of prices and stock is
  Shopify's word, as everywhere.
*/
const HomeWear = lazy(() => import("@/components/calm/shop/HomeWear"));

const J = "/assets/j/";
/* The first photograph, and the two that stand beside it where there is room: each of them is one of the pieces that sell best. */
const TOPS: { of: string; kind: Kind; shot: Shot }[] = [
  { of: "bold-nocturne-chain", kind: "Necklaces", shot: { src: `${J}home-chain-e586cdc9.webp`, ar: 1.242, at: "50% 30%", say: "A bold gold link chain, worn with an open white linen shirt" } },
  { of: "silk-mesh-cuff", kind: "Bracelets", shot: { src: `${J}home-cuff-42c23854.webp`, ar: 1.242, at: "50% 55%", say: "A gold mesh cuff on the wrist, on white linen" } },
  { of: "woven-gold-hoops", kind: "Earrings", shot: { src: `${J}woven-gold-hoops-worn-24e27a27.webp`, ar: 1.241, at: "50% 62%", say: "Woven gold hoops, worn with a white collar" } },
];
const SHOTS: { kind: Kind; shot: Shot }[] = [
  { kind: "Earrings", shot: { src: `${J}kind-earrings-f93c534e.webp`, ar: 1.25, say: "Gold link drops with a ring of small stones, worn" } },
  { kind: "Necklaces", shot: { src: `${J}kind-necklaces-6157f47b.webp`, ar: 1.25, say: "Two fine gold chains with marquise stones, worn with a white shirt" } },
  { kind: "Bracelets", shot: { src: `${J}kind-bracelets-651660d3.webp`, ar: 1.25, say: "A twisted gold cuff with a pearl at each end, worn" } },
  { kind: "Rings", shot: { src: `${J}kind-rings-361d6735.webp`, ar: 1.25, say: "A butterfly ring set with lilac stones, worn" } },
];
const OUTFITS = {
  few: { src: `${J}outfits-few-59b9b1c6.webp`, ar: 560 / 1123, say: "" },
  all: { src: `${J}outfits-all-ce6a170c.webp`, ar: 620 / 2398, say: "" },
};
const PRESS = { src: index.press, ar: 0.32 };
const TRIED = "bold-nocturne-chain"; // she wears it with the drops and the bracelet of its design
const BEST = 8;

/* Every way once, whatever it is called in the lists it is from. */
const SOUGHT = [...popularSearches, ...menuEdits, ...menuOccasions].filter((l, i, all) => l.to !== "/jewellery" && all.findIndex((o) => o.to === l.to) === i).map((l) => [l.label, l.to] as const);
const STEPS = [
  ["Share your vision", "Share your dream look with us on WhatsApp."],
  ["Curated design options", "Receive curated design, colour, and fabric options, handpicked for you."],
  ["Finalise your style", "Choose your fabric and silhouette, then share your measurements."],
  ["Personal consultation", "A personal consultation call to refine every last detail."],
  ["Delivered to you", "Your customised outfit, delivered to your doorstep."],
] as const;

const CalmHome = () => {
  const { jewellery, isLive } = useLiveJewellery();
  const book = useBook();
  const cart = useCalmCart(book);
  const frame = useFrame({ book });
  const { open } = frame;
  const onOpen = useCallback((p: Piece) => open(p), [open]);
  const films = useFilms(book);

  const tops = useMemo(() => TOPS.map(({ of, kind, shot }) => ({ kind, shot, piece: book.find(of) })), [book]);
  const best = useMemo(() => book.best.slice(0, BEST), [book]);
  const from = useMemo(() => {
    const all = book.all.filter((p) => !p.out && p.price > 0).map((p) => p.price);
    return all.length ? Math.min(...all) : undefined;
  }, [book]);
  return (
    <>
      <PageSEO
        title="Naira Flore | Demi-Fine Jewellery & Custom Outfits"
        description="Demi-fine, anti-tarnish zircone jewellery, 18K gold coated, and outfits made to measure in our Nashik studio. Free insured shipping across India."
        canonical="https://nairaflore.com/"
        jsonLd={organizationLd as unknown as Record<string, unknown>}
      />
      <Home
        tops={tops} kinds={SHOTS} best={best} from={from} said={said} press={PRESS} films={films} outfits={OUTFITS}
        cart={cart} ways={frame.ways} asks={frame.asks} bag={frame.bag}
        tryOn={(add) => (
          <Suspense fallback={null}>
            <HomeWear handle={TRIED} cart={cart} onAdd={add} onBag={frame.onBag} onOpen={onOpen} />
          </Suspense>
        )}
        onKind={(k) => frame.kind(k as Kind)} onOpen={onOpen} onMenu={frame.onMenu} onFind={frame.onFind} onHome={frame.onHome} onBag={frame.onBag}
      >
        <section className="ca-reads" aria-label="To read">
          <Read title="About Naira">
            <img className="ca-read__face" src={founder} alt="Vandana, founder of Naira Flore, in her Nashik studio" width={430} height={538} loading="lazy" decoding="async" />
            <p>
              Naira Flore began in a small studio in Nashik, and the studio still makes outfits to measure: you share the look you want on WhatsApp, choose the fabric and silhouette, and it is stitched by hand to your measurements.
            </p>
            <p>Beside them sits Naira Petite, our demi-fine jewellery: 18K gold coated, anti-tarnish, and made to be worn every day.</p>
            <p>Vandana Kotecha, founder</p>
          </Read>
          <Read title="How a custom outfit is made">
            <dl>
              {STEPS.map(([say, how]) => (
                <div key={say}>
                  <dt>{say}</dt>
                  <dd>{how}</dd>
                </div>
              ))}
            </dl>
          </Read>
          <Read title="Popular searches">
            <Links asks={frame.asks} of={SOUGHT} />
          </Read>
          <Read title="Guides">
            <Links asks={frame.asks} of={GUIDES} />
          </Read>
        </section>
      </Home>
      {frame.menu}
      {captured() && isLive && <script type="application/json" id={SAVED_ID} dangerouslySetInnerHTML={{ __html: savedBook(jewellery) }} />}
    </>
  );
};

export default CalmHome;
