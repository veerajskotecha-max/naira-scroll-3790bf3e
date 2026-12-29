import { Navigate, useSearchParams } from "react-router-dom";
import Some from "@/components/calm/shop/Some";
import { rupees } from "@/components/calm/sums";
import type { Piece } from "@/components/calm/types";
import PageSEO, { breadcrumbLd } from "@/components/PageSEO";
import { NOCTURNE_HANDLES, NOCTURNE_PATH } from "@/data/boldNocturneSet";
import { SITE_URL } from "@/data/seoContent";
import { offerLine, paramsForView, setTotal, viewOf } from "@/lib/boldNocturneSet";
import { shopifyOgImage } from "@/lib/shopifyImage";

const CANONICAL = `${SITE_URL}${NOCTURNE_PATH}`;
const NAME = "The Bold Nocturne Set";
const WORN = "bold-nocturne-chain"; // she wears it with the drops and the bracelet of its design

/*
  The Bold Nocturne set, at /bold-nocturne-set: the page its adverts link to
  ("WEAR BOTH.", the owner, 4 Dec 2026: "Make one landing page for these 3
  set ... like other all product page ... For ads"). She wears all three; the
  pieces, each to be had by itself, stand under her.

  Nothing here sells a "set": every piece goes into the bag as its own Shopify
  variant, so stock comes off each listing once, and the sum of the three is
  what the bag and the checkout reach (lib/promo).

  The former page also showed the bestsellers and the whole catalogue. Links to
  those views go to the pages that have them now, with the advert's utm_* and
  fbclid.
*/
const BoldNocturneSet = () => {
  const [params] = useSearchParams();
  const view = viewOf(params.get("view"));
  if (view !== "set") return <Navigate to={{ pathname: view === "all" ? "/jewellery" : "/the-golden-hour", search: String(paramsForView(params, "set")) }} replace />;
  return (
    <Some>
      {({ book, tiles, wear }) => {
        const pieces = NOCTURNE_HANDLES.map(book.find).filter((p): p is Piece => !!p);
        const total = setTotal(pieces.map((p) => ({ price: p.price, availableForSale: !p.out })));
        const photo = book.said(WORN)?.image;
        return (
          <>
            <PageSEO
              title="The Bold Nocturne Set: Drops, Bracelet and Chain"
              description="The Bold Nocturne Drops, Bracelet and Chain by Naira Petite: polished oval links with one pavé set link, a PVD 18K gold coating on surgical stainless steel, waterproof and tarnish free."
              canonical={CANONICAL}
              /* The share card's photo at 1200px as a JPEG (lib/shopifyImage): the
                 full-size original is several MB, which WhatsApp drops silently. */
              image={photo ? shopifyOgImage(photo) : undefined}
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
                  numberOfItems: pieces.length,
                  itemListElement: pieces.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/jewellery/${p.handle}` })),
                },
              ]}
            />
            <main className="ca-gift ca-set">
              <h1 className="ca-h">{NAME}</h1>
              <p className="ca-small">The same polished oval links at the ear, the wrist and the neck</p>
              {wear(WORN, true)}
              <section className="ca-best" aria-label="The three pieces">
                <h2 className="ca-sr">The three pieces</h2>
                {tiles(pieces)}
                {total && (
                  <p className="ca-set__sum">
                    All three{" "}
                    <span className="ca-price">
                      <s>{rupees(total.full)}</s> {rupees(total.withOffer)}
                    </span>
                    <small>{offerLine()}</small>
                  </p>
                )}
                <p className="ca-small">PVD 18K gold coating on surgical stainless steel, waterproof and tarnish free</p>
              </section>
            </main>
          </>
        );
      }}
    </Some>
  );
};

export default BoldNocturneSet;
