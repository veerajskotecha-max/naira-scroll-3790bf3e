/*
  Shiprocket Fastrr one-click checkout — "Custom frontend + Shopify backend"
  integration, exactly as documented by Shiprocket:

    <input type="hidden" value="<seller-domain>" id="sellerDomain"/>
    <script src=".../channels/shopify.js" defer></script>
    <link rel="stylesheet" href=".../styles/shopify.css">

    shiprocketCheckoutEvents.buyDirect({ type, products, couponCode,
                                         utmParams, cartAttributes })

  Note what this flow does NOT send: prices. Fastrr resolves the line items from
  Shopify by variant id, so Shopify remains the single source of truth for
  price, stock and discounts (the earlier mobile-app script needed a price and
  carried a 100x unit risk — that is gone).

  Everything here is best-effort. If the script is blocked, slow, or the
  checkout is reported down, the caller keeps the existing Shopify checkout URL
  — a checkout button must never dead-end on a third-party script.
*/
import type { CartItem } from "@/contexts/CartContext";
import { sessionUtmParams } from "@/lib/landingUtm";
import { shopifyNumericId, CURRENCY } from "@/lib/pixel";
import { getFbBrowserId, getFbClickId, getVisitorId } from "@/lib/visitorId";
import { SIZE_ATTRIBUTE } from "@/lib/shopify";
import { CHAIN_GIFT_VARIANT_ID, hasGiftLine, orderEarnsChain } from "@/lib/giftOffer";

const SCRIPT_SRC = "https://fastrr-boost-ui.pickrr.com/assets/js/channels/shopify.js";
const STYLE_HREF = "https://fastrr-boost-ui.pickrr.com/assets/styles/shopify.css";
const SCRIPT_TIMEOUT_MS = 6000;

/* Set VITE_CHECKOUT_PROVIDER=shopify to fall back to Shopify's own checkout. */
export const CHECKOUT_PROVIDER =
  ((import.meta.env.VITE_CHECKOUT_PROVIDER ?? "") as string).toString().trim().toLowerCase() || "fastrr";

export const isFastrrEnabled = () => CHECKOUT_PROVIDER === "fastrr";

/* Shiprocket has activated the merchant account, so co-branding follows the
   active Fastrr provider by default. It can still be suppressed explicitly
   without disabling the integration or its Shopify safety fallback. */
export const isFastrrBrandingEnabled = () =>
  isFastrrEnabled() &&
  ((import.meta.env.VITE_FASTRR_BRANDING_ENABLED ?? "true") as string).toString().trim().toLowerCase() !== "false";

/*
  The domain Fastrr has our configuration saved against.

  This is NOT the Shopify permanent domain, which is the intuitive guess and is
  what this used to send. Fastrr's seller lookup is keyed on the storefront
  domain, and querying their own seller-config API settles it:

    nc5eti-gp.myshopify.com   402  "Seller not found or inactive"
    nairaflore.com            201  active
    www.nairaflore.com        402
    payments.nairaflore.com   402

  With the wrong value their script still loads and the checkout UI still
  mounts — it then fails seller lookup, reports
  NATIVE_REDIRECT_THRESHOLD_BREACHED and redirects to the fallback, so the
  symptom is a silent bounce to Shopify checkout rather than an error. Note it
  is the apex domain: the www host is a separate, inactive record.
*/
export const FASTRR_DOMAIN =
  ((import.meta.env.VITE_FASTRR_DOMAIN ?? "") as string).toString().trim() || "nairaflore.com";

export interface FastrrProduct {
  variantId: string;
  quantity: number;
  /* The line's own notes. Fastrr's script reads a Shopify cart line's
     properties into this same field, so it is the line's Size here too. */
  customAttributes?: Record<string, string>;
}

type BuyDirectPayload = {
  type: "cart" | "product";
  products: FastrrProduct[];
  couponCode?: string;
  utmParams?: string;
  cartAttributes?: Record<string, string>;
  /* Undocumented but read by their script: where to send the shopper if
     initiation fails. We pass Shopify's checkout URL. */
  fallbackUrl?: string;
};

declare global {
  interface Window {
    shiprocketCheckoutEvents?: {
      buyDirect?: (payload: BuyDirectPayload) => void;
    };
  }
}

let scriptPromise: Promise<boolean> | null = null;

/* The script reads the seller domain from a hidden input in the document, so it
   must exist before the script runs. */
const ensureSellerDomainInput = () => {
  if (typeof document === "undefined") return;
  let input = document.getElementById("sellerDomain") as HTMLInputElement | null;
  if (!input) {
    input = document.createElement("input");
    input.type = "hidden";
    input.id = "sellerDomain";
    document.body.appendChild(input);
  }
  input.value = FASTRR_DOMAIN;
};

const ensureStylesheet = () => {
  if (typeof document === "undefined") return;
  if (document.querySelector(`link[href="${STYLE_HREF}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = STYLE_HREF;
  document.head.appendChild(link);
};

const isReady = () => typeof window !== "undefined" && typeof window.shiprocketCheckoutEvents?.buyDirect === "function";

const loadFastrrScript = (): Promise<boolean> => {
  if (typeof window === "undefined" || typeof document === "undefined") return Promise.resolve(false);
  if (isReady()) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;

  ensureSellerDomainInput();
  ensureStylesheet();

  scriptPromise = new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      /* Allow a later checkout attempt to retry a failed load. */
      if (!ok) scriptPromise = null;
      resolve(ok);
    };

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => finish(isReady()));
    script.addEventListener("error", () => finish(false));

    if (!existing) {
      script.src = SCRIPT_SRC;
      script.defer = true;
      document.head.appendChild(script);
    }

    /* Never hold the shopper behind a stalled third-party script. */
    window.setTimeout(() => finish(isReady()), SCRIPT_TIMEOUT_MS);
  });

  return scriptPromise;
};

/** Pre-warm the script so the checkout tap itself stays instant. */
export const primeFastrr = () => {
  if (!isFastrrEnabled()) return;
  void loadFastrrScript();
};

export const toFastrrProducts = (items: CartItem[]): FastrrProduct[] =>
  items
    .map((item): FastrrProduct | null => {
      const variantId = shopifyNumericId(item.variantId) ?? item.variantId;
      if (!variantId) return null;
      /* A ring Shopify does not sell in sizes carries its size as a note, as
         its Shopify cart line does; without it the order had no size. */
      const size = item.size?.trim();
      return {
        variantId: String(variantId),
        quantity: item.quantity,
        ...(size ? { customAttributes: { [SIZE_ATTRIBUTE]: size } } : {}),
      };
    })
    .filter((product): product is FastrrProduct => product !== null);

/* UTM values from the current URL, forwarded verbatim so Shopify's order sees
   the same campaign our own analytics recorded. */
export const currentUtmParams = (search = typeof window === "undefined" ? "" : window.location.search): string => {
  const params = new URLSearchParams(search);
  const pairs: string[] = [];
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const value = params.get(key);
    if (value) pairs.push(`${key}=${encodeURIComponent(value)}`);
  }
  return pairs.join("&");
};

/* Opaque ids only — same values we already attach to the Shopify cart, so a
   Fastrr order can be joined back to the browsing session. No personal data.
   And every size picked, as one note on the order: Fastrr orders are known to
   keep these attributes, which a line's own note is not yet proven to do. */
export const fastrrCartAttributes = (items: CartItem[] = []): Record<string, string> => {
  const attrs: Record<string, string> = {};
  const vid = getVisitorId();
  if (vid) attrs.naira_visitor_id = vid;
  const fbc = getFbClickId();
  if (fbc) attrs.fbc = fbc;
  const fbp = getFbBrowserId();
  if (fbp) attrs.fbp = fbp;
  attrs.currency = CURRENCY;
  const sizes = items
    .filter((item) => item.size?.trim())
    .map((item) => `${item.name}: ${item.size!.trim()}${item.quantity > 1 ? ` x${item.quantity}` : ""}`);
  if (sizes.length) attrs.sizes = sizes.join("; ");
  return attrs;
};

/**
 * Opens Fastrr's checkout for the given bag.
 * Returns false on any failure so the caller can fall back to Shopify checkout.
 */
export const startFastrrCheckout = async (
  items: CartItem[],
  options: { couponCode?: string | null; fallbackUrl?: string } = {}
): Promise<boolean> => {
  if (!isFastrrEnabled()) return false;
  const products = toFastrrProducts(items);
  if (!products.length) return false;
  /* The free Toggle Link Chain (giftOffer.ts): an order whose pieces come to
     ₹4,000 or more after its one coupon gets the ₹0 gift listing as one more
     line. Fastrr prices it from Shopify, so it adds nothing to the total and
     the coupon still applies to the rest; its stock comes off the gift
     listing. Never a second one, and never in a bag that does not earn it. */
  const earnsChain = orderEarnsChain(items, options.couponCode) && !hasGiftLine(items);
  if (earnsChain) products.push({ variantId: CHAIN_GIFT_VARIANT_ID, quantity: 1 });

  try {
    const ready = await loadFastrrScript();
    if (!ready || typeof window.shiprocketCheckoutEvents?.buyDirect !== "function") return false;

    ensureSellerDomainInput();

    /* The campaign the session landed with: by the tap the address may be a
       page the shopper browsed to, with no campaign left on it. */
    const utmParams = sessionUtmParams() || currentUtmParams();
    const payload: BuyDirectPayload = {
      type: "cart",
      products,
      cartAttributes: { ...fastrrCartAttributes(items), ...(earnsChain ? { free_gift: "Toggle Link Chain" } : {}) },
      ...(utmParams ? { utmParams } : {}),
      /* Their payload carries exactly ONE coupon code and there is no way to
         hand it a second: the script reduces `couponCode` to a single
         `couponCodeCookie`, falling back to a `discount_code` cookie. Joining
         two with a comma was tried against the live checkout and is worse than
         useless — Fastrr treated "BUY2,NAIRA10" as one unknown code and
         applied NEITHER, returning couponCodes [] and totalDiscount 0.00. So
         we send the single code the bag is sure of; a second one stacks only
         if the shopper enters it in Fastrr's own coupon field. */
      ...(options.couponCode ? { couponCode: options.couponCode } : {}),
      ...(options.fallbackUrl ? { fallbackUrl: options.fallbackUrl } : {}),
    };

    window.shiprocketCheckoutEvents.buyDirect(payload);
    return true;
  } catch (error) {
    console.error("Fastrr checkout could not be started", error);
    return false;
  }
};
