import { useMemo } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { KINDS } from "@/components/calm/kinds";
import Some from "@/components/calm/shop/Some";
import type { Piece } from "@/components/calm/types";
import PageSEO from "@/components/PageSEO";
import { resolveEdit } from "@/data/adsEdit";
import { SITE_URL } from "@/data/seoContent";
import { useLiveJewellery } from "@/hooks/useLiveJewellery";

/* The Golden Hour: a private edit used only in paid campaigns: the curated
   bestsellers, on a page of their own. Deliberately absent from menus, footer
   and sitemap, and marked noindex: the only way in is the ad link. An advert
   for one kind of piece links to ?category=Rings; the whole catalogue
   (?view=all), or a kind the edit has nothing of, is Shop All, with whatever
   the link carries. */
const GoldenHourEdit = () => {
  const [params] = useSearchParams();
  const { jewellery } = useLiveJewellery();
  const edit = useMemo(() => resolveEdit(jewellery), [jewellery]);
  const asked = params.get("category")?.toLowerCase();
  const kind = KINDS.slice(1).find((k) => k.toLowerCase() === asked);
  const here = kind ? edit.filter((p) => p.category === kind) : edit;
  if (params.get("view") === "all" || !here.length) {
    const rest = new URLSearchParams(params);
    rest.delete("view");
    return <Navigate to={{ pathname: "/jewellery", search: String(rest) }} replace />;
  }
  return (
    <Some>
      {({ book, tiles }) => (
        <>
          <PageSEO
            title="The Golden Hour | A Private Edit"
            description="Our selected Naira Flore bestsellers, chosen for the golden hour. 18K gold tone, waterproof and anti-tarnish, with free insured shipping."
            canonical={`${SITE_URL}/the-golden-hour`}
            image={here[0]?.image}
            noindex
          />
          <main className="ca-gift">
            <h1 className="ca-h">The Golden Hour</h1>
            <p className="ca-small">Our selected bestsellers</p>
            <section className="ca-best" aria-label="Our bestsellers">
              {/* What cannot be had today stands last. */}
              {tiles(here.map((p) => book.find(p.handle)).filter((p): p is Piece => !!p).sort((a, b) => Number(!!a.out) - Number(!!b.out)))}
              <Link className="ca-buy ca-buy--line" to="/jewellery">
                Shop all
              </Link>
            </section>
          </main>
        </>
      )}
    </Some>
  );
};

export default GoldenHourEdit;
