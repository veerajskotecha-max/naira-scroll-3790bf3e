import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { matchPath, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import raw from "@/data/calm/ideas.json?raw";
import { useBackToClose } from "@/hooks/useBackToClose";
import { getSupabase } from "@/integrations/supabase/lazy";
import { clarityEvent } from "@/lib/clarity";
import { discountedSubtotal, getPromoCode, resolveCartDiscount } from "@/lib/promo";
import { SHIPPING_CHARGE } from "@/lib/serviceability";
import Bag from "../Bag";
import Fit from "../Fit";
import { mateOf } from "../goes";
import type { Cart, Piece } from "../types";
import "../calm.css";
import { busy, heard, say, settled, useCalmCart } from "./cart";
import { inNewLook } from "@/lib/newLook";
import { index, useBook } from "./catalogue";
import { asksOf, othersOf, useGo, useAhead } from "./go";

/* What goes with each piece, the closest first. */
const goes = JSON.parse(raw) as Record<string, string[] | undefined>;
const chain = { name: "Toggle Link Chain", photo: index.chain };
const OPENING = 8000; // by then the payment page is there, or it does not come

/**
 * The bag itself: the pieces, the offer and the sum as the new look draws them;
 * the lines, the code and the way to the payment page are the shop's own
 * (contexts/CartContext), step by step as in the former bag.
 */
const FullBag = () => {
  const shop = useCart();
  const { isDrawerOpen: open, setDrawerOpen, syncCart, items } = shop;
  const { user } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const go = useGo();
  const book = useBook();
  useAhead(!inNewLook(pathname)); // on its own pages the new look sees to it itself
  const cart = useCalmCart(book);
  const { requestClose, closeThen, releaseEntry } = useBackToClose("caBag", open, setDrawerOpen);
  const [fit, setFit] = useState<Piece | null>(null);
  const askFit = useCallback((on: boolean) => !on && setFit(null), []);
  const { requestClose: closeFit, closeThen: leaveFit } = useBackToClose("caBagFit", !!fit, askFit);

  useEffect(() => {
    /* What is on its way in brings the bag back from Shopify itself. */
    if (open && !busy()) void syncCart();
    if (!open) heard();
  }, [open, syncCart]);
  /* The bag in the session recording: opened, and closed with pieces in it. */
  const was = useRef(false);
  useEffect(() => {
    if (open && !was.current) clarityEvent("bag_opened");
    if (!open && was.current && items.length) clarityEvent("bag_closed");
    was.current = open;
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  /* What matches the piece on this page, if it is in the bag, or else the last one put in, most closely; places she has nothing for yet first. */
  const here = matchPath("/jewellery/:handle", pathname)?.params.handle;
  const ideas = useMemo(() => {
    const at = cart.lines.find((l) => (l.piece.of ?? l.piece.handle) === here)?.piece ?? cart.lines[cart.lines.length - 1]?.piece;
    const handle = at ? at.of ?? at.handle : here;
    const say = at?.chosen?.split(", ").find((s) => !/^US /.test(s));
    const own = (goes[`${handle}~${say}`] ?? goes[handle ?? ""] ?? []).map((x) => mateOf(x, book.find)?.piece).filter((p): p is Piece => !!p);
    const full = new Set(cart.lines.map((l) => l.piece.place));
    return [...new Set([...own.filter((p) => !full.has(p.place)), ...own, ...book.best])];
  }, [cart.lines, here, book]);

  const own = useMemo<Cart>(
    () => ({
      ...cart,
      add: (pieces, quantity) => {
        /* Not when she only puts a piece back. */
        if (quantity === undefined) clarityEvent(cart.lines.length ? "bag_pair_added" : "bag_empty_added");
        cart.add(pieces, quantity);
      },
    }),
    [cart],
  );
  const leave = useCallback((to: string) => closeThen(() => navigate(to)), [closeThen, navigate]);
  const asks = asksOf(leave, cart.lines.length ? `my bag: ${cart.lines.map((l) => (l.quantity > 1 ? `${l.piece.name} ×${l.quantity}` : l.piece.name)).join(", ")}` : undefined);

  /* The bag as it is when the tap has been carried out, not as it was at the tap. */
  const last = useRef(shop);
  last.current = shop;
  const started = useRef(false);
  const checkout = async () => {
    if (started.current) return;
    started.current = true;
    clarityEvent("bag_checkout_tapped");
    heard();
    /* It goes on with the very bag she has seen, or not at all: every piece in it, at this price, and the bag still open. */
    const many = cart.lines.reduce((n, l) => n + l.quantity, 0);
    const goods = cart.lines.reduce((n, l) => n + l.piece.price * l.quantity, 0);
    const there = await settled();
    const { isDrawerOpen, totalItems, subtotal } = last.current;
    if (!there || !isDrawerOpen || totalItems !== many || Math.abs(subtotal - goods) >= 1) {
      started.current = false;
      if (isDrawerOpen) say(there ? "Your bag has changed. Please look it over, then tap Checkout." : "Your bag is still being filled. Please tap Checkout again in a moment.");
      return;
    }
    await releaseEntry();
    try {
      if (user) {
        const { items, totalItems, subtotal, checkoutUrl } = last.current;
        const supabase = await getSupabase();
        await supabase.from("member_orders").insert({
          user_id: user.id,
          email: user.email ?? null,
          items: items.map((item) => ({ name: item.name, quantity: item.quantity, size: item.size ?? null, image: item.image, price: item.priceLabel })),
          item_count: totalItems,
          total: discountedSubtotal(subtotal, resolveCartDiscount({ totalItems, promoCode: getPromoCode() })) + SHIPPING_CHARGE,
          currency: items[0]?.currencyCode || "INR",
          checkout_url: checkoutUrl,
          status: "checkout_started",
          source: "website",
        });
      }
    } catch {
      /* What is written down for her account must never stand in the way of the payment. */
    } finally {
      if (last.current.isDrawerOpen) last.current.checkout();
      started.current = false;
    }
    await new Promise((done) => window.setTimeout(done, OPENING));
  };

  const others = useMemo(() => othersOf(book), [book]);
  return (
    <div className="ca">
      <Bag open={open} onClose={requestClose} cart={own} ideas={ideas} first={book.best} chain={chain} asks={asks} onFit={setFit} onOpen={(p) => closeThen(() => go(p))} onAll={() => leave("/jewellery")} onGo={leave} onCheckout={checkout} />
      <Fit open={fit} asks={asks} othersOf={others} onClose={closeFit} onOpen={(p) => leaveFit(() => closeThen(() => go(p)))} />
    </div>
  );
};

export default FullBag;
