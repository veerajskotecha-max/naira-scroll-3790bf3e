import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { Navigate, useParams } from "react-router-dom";
import Bare from "@/components/calm/shop/Bare";
import { JEWELLERY_HANDLES } from "@/data/jewelleryHandles";
import { isJewelleryProduct } from "@/lib/isJewelleryProduct";
import { fetchShopifyProductByHandle } from "@/lib/shopify";
import { reportShopperPerformance } from "@/lib/shopperPerformance";

/** Where every outfit leads: they are made to measure, and not shown one by one (the owner, 29 Dec 2026: "only custom outfit one"). */
const OUTFITS = "/customize";

/*
  Shopify's own addresses, /product/<handle> and /products/<handle>, which
  adverts, its product feeds and old links use. Nothing is sold here: a piece
  of jewellery goes on to its own page, an outfit to the custom outfits, and
  what Shopify no longer has to the whole shop. The advert's ?fbclid= and
  utm_* go along each time.

  A handle known to be jewellery goes on at the first render: waiting for
  Shopify's answer showed paid visits a blank page. For the outfits known to a
  build, both addresses are a copy of the custom outfits page
  (scripts/prerender.ts), so this is only for those listed since.
*/
const ProductDetail = () => {
  const { id } = useParams();
  const known = Boolean(id && JEWELLERY_HANDLES.has(id));
  const { data: product, isLoading, isError } = useQuery({
    queryKey: ["shopify-product", id],
    queryFn: () => fetchShopifyProductByHandle(id ?? ""),
    enabled: Boolean(id) && !known,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  useEffect(() => {
    if (!known && !isLoading && (isError || !product)) {
      reportShopperPerformance(isError ? "product_load_error" : "missing_product");
    }
  }, [known, isLoading, isError, product, id]);

  if (known) return <Navigate to={{ pathname: `/jewellery/${id}`, search: window.location.search }} replace />;

  if (isLoading) {
    return (
      <Bare title="One moment">
        <Helmet>
          <title>One moment | Naira Flore</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <span className="ca-bare__wait" role="status" aria-label="Opening the page" />
      </Bare>
    );
  }

  /* A handle Shopify no longer returns, unlisted or drafted since the advert
     was made: the shop, not a page that says it is gone. */
  if (isError || !product) {
    return <Navigate to={{ pathname: "/jewellery", search: window.location.search }} replace />;
  }

  return <Navigate to={{ pathname: isJewelleryProduct(product) ? `/jewellery/${product.handle}` : OUTFITS, search: window.location.search }} replace />;
};

export default ProductDetail;
