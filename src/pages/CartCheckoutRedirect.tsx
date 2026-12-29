import { useEffect, useMemo, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import Bare from "@/components/calm/shop/Bare";
import { CHECKOUT_DOMAIN } from "@/lib/shopify";

/**
 * Safety net for Shopify checkout links that land on our own domain.
 *
 * Shopify's primary domain is nairaflore.com, which is served by this app — so
 * Shopify sometimes bounces a checkout (/cart/c/<token> or /checkouts/cn/<token>)
 * to nairaflore.com, where it would hit our 404. We catch those paths and send
 * the shopper back to the branded checkout domain, keeping every
 * query param (key, discount, channel) intact.
 */
const CartCheckoutRedirect = () => {
  const { token } = useParams<{ token: string }>();
  const { search, pathname } = useLocation();
  const [showFallback, setShowFallback] = useState(false);
  const checkoutTarget = useMemo(() => {
    const fallbackToken = pathname.split("/").filter(Boolean).pop();
    const checkoutToken = token || fallbackToken;
    if (!checkoutToken) return null;
    const params = new URLSearchParams(search);
    params.set("channel", "online_store");
    return `https://${CHECKOUT_DOMAIN}/checkouts/cn/${checkoutToken}?${params.toString()}`;
  }, [pathname, search, token]);

  useEffect(() => {
    if (!checkoutTarget) {
      window.location.replace("/");
      return;
    }
    const fallbackTimer = window.setTimeout(() => setShowFallback(true), 3000);
    window.location.replace(checkoutTarget);
    return () => window.clearTimeout(fallbackTimer);
  }, [checkoutTarget]);

  return (
    <Bare title="Taking you to secure checkout">
      <span className="ca-bare__wait" aria-hidden="true" />
      {showFallback && checkoutTarget && (
        <>
          <a href={checkoutTarget} className="ca-buy">
            Continue to secure checkout
          </a>
          <a href="/jewellery" className="ca-link">
            Return to jewellery
          </a>
        </>
      )}
    </Bare>
  );
};

export default CartCheckoutRedirect;
