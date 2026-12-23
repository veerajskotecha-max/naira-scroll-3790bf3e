import type { CSSProperties, MouseEvent } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { cleanButton, percent, rupees } from "@/components/clean";
import UpiBadges from "@/components/checkout/UpiBadges";
import { MastercardMark, VisaMark } from "@/components/cart/PayMarks";
import Gem from "@/components/look/Gem";
import type { JewelPiece } from "@/data/jewellery";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import type { Offered } from "@/lib/showBag";
import { shopifyImage } from "@/lib/shopifyImage";
import { clientsLabel, SHOP_RATING } from "@/lib/trust";

/*
  PREVIEW ONLY (look "c", lib/look.ts). The Showpiece bag's own parts. The bag
  itself (components/CartDrawerNext) is the live one: it works out every
  figure with the checkout's resolver and hands them here to be shown.

    ShowGift      the free chain as a thing with a photograph: what it is
                  worth and what earns it, then that it is in the order
    ShowGoesWith  up to three pieces offered beside the bag, each in one
                  colour and saying what it would do to this bag, one tap
                  to add
    ShowTrust     the shop's rating and the ways to pay on one row, above
                  Checkout (the owner's ask of 16 Nov 2026, in less room)
*/

/* ---------- the gift ---------- */
type GiftProps = {
  /** The bag's total after its discount is at the gift's minimum or over. */
  earned: boolean;
  /** How far the total has come toward the minimum, 0 to 1. */
  progress: number;
  /** The chain's own photograph, once the catalogue is here. */
  photo?: string;
};

/* The row of stones above the list says how many rupees are still to go, and
   says it wherever the list is scrolled to. This card says the rest once: the
   gift, what it is worth and what earns it; its line shows how far. */
export const ShowGift = ({ earned, progress, photo }: GiftProps) => (
  /* `data-gift-line` is the bag's own name for the line the checkout adds to
     the order; it is kept for the earned gift alone. */
  <li className="sp-gift" data-gift-card={earned ? "earned" : "ahead"} {...(earned ? { "data-gift-line": "" } : null)}>
    <span className="sp-gift__photo">
      {photo ? <img src={shopifyImage(photo, 120) || photo} alt="" width={48} height={60} loading="lazy" decoding="async" /> : <Gem kind="stone" fill="#FFBDA8" />}
    </span>
    <span className="sp-gift__say">
      <span className="sp-gift__label">{earned ? "Your free gift" : `A gift worth ${rupees(CHAIN_GIFT.worth)}`}</span>
      <span className="sp-gift__name">Toggle Link Chain</span>
      <span className="sp-gift__note">
        {earned ? "Added to your order at checkout" : `Free when your bag reaches ${rupees(CHAIN_GIFT.minimum)} after discounts`}
      </span>
    </span>
    {earned && (
      <span className="sp-gift__price">
        <del>
          <span className="nc-sr">worth </span>
          {rupees(CHAIN_GIFT.worth)}
        </del>
        <b>Free</b>
      </span>
    )}
    {!earned && <span className="sp-gift__meter" aria-hidden="true" style={{ ["--p" as string]: Math.min(1, Math.max(0, progress)) } as CSSProperties} />}
  </li>
);

/* ---------- the pieces that go with the bag ---------- */
export type GoesWithCard = Offered & {
  piece: JewelPiece;
  /** What adding it, in the colour offered, does to the bag as it stands (promo.ts `addOnEffect`). */
  effect: { adds: number; saves: number; rate: number };
  /** It takes the bag to a richer step. */
  lifts: boolean;
  /** It takes the bag's total to the free chain. */
  gifts: boolean;
};

type GoesWithProps = {
  cards: GoesWithCard[];
  /** The handle being added, if one is. */
  adding: string | null;
  disabled: boolean;
  onAdd: (card: GoesWithCard) => void;
  /** Closes the bag before following a link out of it. */
  onLeave: (event: MouseEvent<HTMLAnchorElement>) => void;
};

/* What the piece earns, as the card's first line: the reason to add it. */
const why = ({ effect, lifts, gifts }: GoesWithCard) =>
  lifts && gifts
    ? `${percent(effect.rate)} off your bag + your free chain`
    : lifts
      ? `Takes your bag to ${percent(effect.rate)} off`
      : gifts
        ? "Earns your free chain"
        : "Goes with your bag";

const adds = ({ adds: sum }: GoesWithCard["effect"]) =>
  sum > 0 ? `Adds ${rupees(sum)} to your total` : sum < 0 ? `Your total drops by ${rupees(-sum)}` : "Your total stays the same";

export const ShowGoesWith = ({ cards, adding, disabled, onAdd, onLeave }: GoesWithProps) => {
  if (!cards.length) return null;
  /* It stays at the foot of the list only while a piece here would still
     earn something; after that it is the list's last row and scrolls with it. */
  const pinned = cards.some((card) => card.lifts || card.gifts);
  return (
    <aside className="sp-goes" data-goes-with="" data-pinned={pinned ? "" : undefined} {...(pinned ? { "data-bag-addon": cards[0].piece.handle } : null)} aria-label="Goes with your bag">
      <ul className="sp-goes__row">
        {cards.map((card) => {
          const { piece, image, to, colour, mark } = card;
          return (
            <li key={piece.handle} className="sp-goes__card" data-goes={piece.handle} data-colour={colour} data-earns={card.gifts ? "gift" : card.lifts ? "more" : undefined}>
              <Link to={to} onClick={onLeave} tabIndex={-1} aria-hidden="true" className="shrink-0">
                <img src={shopifyImage(image, 120) || image} alt="" className="sp-goes__photo" width={40} height={50} loading="lazy" decoding="async" />
              </Link>
              {/* The words are one link to the piece (its whole block takes
                  the tap); the button beside them is the one that adds. */}
              <div className="sp-goes__say">
                <p className="sp-goes__why">{why(card)}</p>
                <Link to={to} onClick={onLeave} className="sp-goes__name">
                  {mark && <Gem kind={mark.kind} fill={mark.fill} photo={mark.photo} size={12} />}
                  {piece.name}
                  {colour && <span className="nc-sr">, {colour}</span>}
                </Link>
                <p className="sp-goes__adds" data-addon-effect>
                  {adds(card.effect)}
                </p>
              </div>
              <button type="button" onClick={() => onAdd(card)} disabled={disabled} aria-label={`Add ${piece.name}${colour ? `, ${colour},` : ""} to bag`} className={`${cleanButton({ size: "sm" })} shrink-0`}>
                {adding === piece.handle ? <Loader2 size={14} strokeWidth={1.25} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : "Add"}
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
};

/* ---------- the rating and the ways to pay ---------- */
/* The same two facts the live bag states on two lines (cart/BagTrust), on one
   row: the rating and the clients served are still two separate facts, and
   the ways to pay keep their own marks, cash on delivery as the word every
   shopper here uses for it. A screen reader is told all of it in full. */
export const ShowTrust = () => (
  <div data-bag-trust className="sp-trust">
    <p data-rating-line>
      <span aria-hidden="true" className="nc-star">
        ★
      </span>
      <span>
        <span className="nc-sr">Rated </span>
        {SHOP_RATING}/5 · {clientsLabel} clients
      </span>
    </p>
    <p data-pay-line>
      <span className="nc-sr">Pay by UPI, Visa, Mastercard or cash on delivery.</span>
      <span aria-hidden="true">
        <UpiBadges size={18} />
      </span>
      <span aria-hidden="true">
        <VisaMark height={9} />
        <MastercardMark height={13} />
      </span>
      <span aria-hidden="true">COD</span>
    </p>
  </div>
);
