import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import ComingSoon from "@/pages/ComingSoon";
import Bare from "@/components/calm/shop/Bare";
import PageSEO from "@/components/PageSEO";
import { shopifyForwardTarget } from "@/lib/shopifyForward";
import { goToSignIn, isSignInStart } from "@/lib/shopifySignIn";
import { reportShopperPerformance } from "@/lib/shopperPerformance";

/* What she reads until Shopify's page is there: an order opens by itself, all her orders stand behind a sign-in. */
const ORDER = { title: "Opening your order", say: "Taking you to your Naira Flore order.", way: "View your order" };
const SIGN_IN = { title: "Taking you to sign in", say: "Taking you to the sign-in for your Naira Flore orders.", way: "Continue to sign in" };

/**
 * The unmatched-route handler.
 *
 * Almost everything that lands here is genuinely missing and gets the Coming
 * Soon page as before. The exception is Shopify's own customer pages — order
 * status above all — which arrive on this domain because it is the store's
 * primary one. Those are forwarded to Shopify, query string and all (the
 * `key` on an order link is what proves the customer may see it), and so is a
 * tab on its way to Shopify's sign-in (lib/shopifySignIn.ts).
 */
const CatchAll = () => {
  const { pathname, search } = useLocation();
  const target = shopifyForwardTarget(pathname, search);
  const signIn = isSignInStart(pathname);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!target) reportShopperPerformance("unknown_page");
  }, [target, pathname]);

  useEffect(() => {
    if (!target) return;
    // replace, not assign: Back must not return to a URL that only bounces again.
    if (signIn) goToSignIn(target);
    else window.location.replace(target);
    const t = window.setTimeout(() => setSlow(true), 3000);
    return () => window.clearTimeout(t);
  }, [target, signIn]);

  if (!target) return <ComingSoon />;

  const { title, say, way } = signIn ? SIGN_IN : ORDER;
  return (
    <Bare title={`${title}…`}>
      {/* The host answers every address with the homepage's file, canonical and
          "index" included; like Coming Soon, this state must replace them. */}
      <PageSEO title={title} description={say} noindex />
      {slow && (
        <a href={target} className="ca-buy">
          {way}
        </a>
      )}
    </Bare>
  );
};

export default CatchAll;
