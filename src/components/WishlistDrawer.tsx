import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Cross } from "@/components/calm/bits";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useWishlist, type WishlistItem } from "@/contexts/WishlistContext";
import { jewellery, PREORDER_LABEL } from "@/data/jewellery";
import { useSwipeDismiss } from "@/hooks/useSwipeDismiss";
import { followOut, useBackToClose } from "@/hooks/useBackToClose";

/* Jewellery opens on /jewellery/<handle>, outfits on /product/<handle>. A
   piece carries its kind from the moment it is saved. One saved before that
   is looked up in the full list of jewellery handles, fetched only when the
   wishlist opens with such a piece in it: imported here, those 136 handles
   rode in the first download of every page. Until the list arrives,
   /product/<handle> still gets there, as ProductDetail sends a piece in the
   list on to its jewellery page on its first render. */
const bundledHandles = new Set(jewellery.map((j) => j.handle));
let jewelHandles: ReadonlySet<string> | null = null;

const useJewelHandles = (needed: boolean) => {
  const [handles, setHandles] = useState(jewelHandles);
  useEffect(() => {
    if (!needed || handles) return;
    let live = true;
    import("@/data/jewelleryHandles").then(
      (m) => {
        jewelHandles = m.JEWELLERY_HANDLES;
        if (live) setHandles(jewelHandles);
      },
      () => {}, // not fetched: the /product/ hop above still gets there
    );
    return () => {
      live = false;
    };
  }, [needed, handles]);
  return handles;
};

const pathOf = (item: WishlistItem, handles: ReadonlySet<string> | null) => {
  const jewel = item.kind ? item.kind === "jewellery" : bundledHandles.has(item.id) || Boolean(handles?.has(item.id));
  return jewel ? `/jewellery/${item.id}` : `/product/${item.id}`;
};

const WishlistDrawer = () => {
  const { items, removeItem, isDrawerOpen, setDrawerOpen } = useWishlist();
  const handles = useJewelHandles(isDrawerOpen && items.some((item) => !item.kind));
  const contentRef = useRef<HTMLDivElement>(null);
  // The phone's back button closes the wishlist — see useBackToClose.
  const { requestClose, closeThen } = useBackToClose("nfWishlist", isDrawerOpen, setDrawerOpen);
  useSwipeDismiss(contentRef, isDrawerOpen, requestClose);
  const leave = followOut(closeThen, useNavigate());

  return (
    <Sheet open={isDrawerOpen} onOpenChange={(next) => (next ? setDrawerOpen(true) : requestClose())}>
      <SheetContent ref={contentRef} closeClassName="hidden" className="w-full gap-0 border-0 bg-white p-0 shadow-none sm:max-w-[420px]">
        <div className="ca ca-bag">
          <header>
            <SheetTitle className="ca-h">Your wishlist</SheetTitle>
            <button type="button" className="ca-x" onClick={requestClose} aria-label="Close your wishlist">
              <Cross />
            </button>
          </header>
          {items.length === 0 ? (
            <div className="ca-wish__none">
              <p>Tap the heart on a piece you love, and it waits for you here.</p>
              <Link to="/jewellery" onClick={leave} className="ca-buy">
                Shop all
              </Link>
            </div>
          ) : (
            <ul className="ca-bag__scroll ca-wish">
              {items.map((item) => (
                /* The link and Remove are siblings, as on JewelCard: Remove used
                   to sit inside the link (invalid HTML; its word joined the
                   link's name). The name's link is stretched over the row, so a
                   tap on the photo or price still opens the piece. */
                <li key={item.id}>
                  <img src={item.image} alt="" loading="lazy" decoding="async" />
                  <p>
                    <Link to={pathOf(item, handles)} onClick={leave}>
                      {item.name}
                    </Link>
                    <small>{item.price === PREORDER_LABEL ? "Pre-order" : item.price}</small>
                  </p>
                  <button type="button" className="ca-link" onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name} from wishlist`}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default WishlistDrawer;
