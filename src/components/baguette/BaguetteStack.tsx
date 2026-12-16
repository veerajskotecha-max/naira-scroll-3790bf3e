import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { cleanButton, percent, rupees } from "@/components/clean";
import { Tick } from "@/components/pdp/PdpAssurances";
import { bundleEffect } from "@/components/pdp/renew";
import { usePromoCode } from "@/components/pdp/usePromoCode";
import { isBuyable, stackNudge, stackOpening, swatchOf, type BaguetteColour } from "@/lib/baguetteBracelet";
import { cartKeyOf } from "@/lib/cartLines";
import { QUANTITY_OFFERS, resolveCartDiscount } from "@/lib/promo";
import { cartLineFor } from "@/lib/variants";

/*
  "Stack the colours": every colour as a tile to tick, the total for what is
  ticked, and one button that adds them together. The product page's bundle
  (pdp/PdpBundle) for a bracelet whose natural second piece is itself in
  another colour, and the place the buy-more offer (Buy 2, Buy 3) is put to
  work rather than only described.

  The colour being looked at starts ticked with Clear beside it (lib
  `stackOpening`: the listings' own styling tips pair a colour with "a clear
  line bracelet"), so a saving is on the page before anything is tapped.
  Nothing reaches the bag until the button is pressed, and the button says
  how many pieces it adds. Until a tile is ticked by hand the ticks follow the
  colour chosen above; after that they are the shopper's.

  Every figure is the bag's: `bundleEffect` runs promo.ts's resolver and
  rounding over the bag as it stands with these pieces in it, so the total
  here is the change the bag then shows. With pieces already in the bag it
  says what these add, not a price for them alone.

  A colour already in the bag is not sold a second time (the product page's
  rule, renewParts.test.tsx): its tile says "In your bag" and cannot be
  ticked. One more of the same is a tap on + in the bag. A colour that is
  sold out cannot be ticked either.
*/
type Props = {
  colours: readonly BaguetteColour[];
  /** The colour chosen above: the one the stack is built round. */
  selected: string;
  className?: string;
  /** A tile's photograph at a width; the baguette's own stones (lib `swatchOf`) unless a page gives its own. */
  tilePhoto?: (entry: BaguetteColour, width: number) => string | undefined;
};

const stonesOf = (entry: BaguetteColour, width: number) => swatchOf(entry.piece, width);

const BaguetteStack = ({ colours, selected, className = "mt-10 lg:mt-12", tilePhoto = stonesOf }: Props) => {
  const { items, addItem, setDrawerOpen, isLoading, totalItems, subtotal } = useCart();
  const promoCode = usePromoCode();
  const [adding, setAdding] = useState(false);

  const bagKeys = useMemo(() => new Set(items.map((item) => cartKeyOf(item))), [items]);
  const inBag = useMemo(
    () => new Set(colours.filter((entry) => bagKeys.has(cartKeyOf(cartLineFor(entry.piece)))).map((entry) => entry.handle)),
    [colours, bagKeys],
  );
  const canTick = (entry: BaguetteColour) => isBuyable(entry) && !inBag.has(entry.handle);
  const open = colours.filter(canTick);
  const openKey = open.map((entry) => entry.handle).join(" ");

  const [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set(stackOpening(colours, selected, inBag)));
  /* Hers once she has ticked a tile or added the stack; until then it follows
     the colour chosen above and what can still be added. */
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (touched) return;
    setPicked(new Set(stackOpening(colours, selected, inBag)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, openKey, touched]);

  const chosen = open.filter((entry) => picked.has(entry.handle));
  const prices = chosen.map((entry) => entry.piece.price);
  const count = prices.length;
  const effect = bundleEffect({ subtotal, totalItems, promoCode }, prices);
  const bagHasPieces = totalItems > 0;
  /* One more tick, when there is a colour left to tick and it would reach a richer step. */
  const oneMore = count > 0 && count < open.length ? resolveCartDiscount({ totalItems: totalItems + count + 1, promoCode }).rate : 0;
  const nudge = stackNudge(count, effect.rate, oneMore, bagHasPieces);

  const toggle = (handle: string) => {
    setTouched(true);
    setPicked((current) => {
      const next = new Set(current);
      if (next.has(handle)) next.delete(handle);
      else next.add(handle);
      return next;
    });
  };

  const add = async () => {
    if (adding || isLoading || count === 0) return;
    setAdding(true);
    setTouched(true);
    setDrawerOpen(true);
    try {
      for (const entry of chosen) await addItem(cartLineFor(entry.piece));
    } finally {
      setAdding(false);
    }
  };

  if (colours.length < 2) return null;

  /* The gold label follows the ticks: the step these pieces reach. Before a
     step is reached it is the offer's first, said as the offer is said
     everywhere: "extra", on top of the price a piece already sells at. */
  const first = QUANTITY_OFFERS[0];
  const label = !(count > 0 && effect.rate > 0)
    ? `Buy ${first.minQuantity} · extra ${percent(first.rate)} off`
    : bagHasPieces
      ? `Extra ${percent(effect.rate)} off your whole bag`
      : `${count} pieces · extra ${percent(effect.rate)} off`;
  const total =
    effect.adds > 0 ? rupees(effect.adds) : effect.adds < 0 ? `Your total drops by ${rupees(-effect.adds)}` : "Your total stays the same";

  return (
    <section className={`rn-panel rn-panel--bundle rn-reveal ${className}`.trim()} aria-labelledby="stack-the-colours" data-stack>
      <div className="rn-panel__head">
        <h2 id="stack-the-colours" className="nc-heading nc-heading--sheet whitespace-nowrap">
          Stack the colours
        </h2>
        <p key={label} className="nc-label nc-label--gold rn-tick-in shrink-0" data-stack-label>
          {label}
        </p>
      </div>
      <ul className="bq-stack">
        {colours.map((entry) => {
          const held = inBag.has(entry.handle);
          const soldOut = !isBuyable(entry);
          const fixed = held || soldOut;
          const on = held || (!soldOut && picked.has(entry.handle));
          const swatch = tilePhoto(entry, 160);
          return (
            <li key={entry.handle}>
              {/* A label, so a tap anywhere on the tile reaches its input. */}
              <label className="bq-tile" data-on={on ? "" : undefined} data-fixed={fixed ? "" : undefined} data-stack-colour={entry.colour.toLowerCase()}>
                <input
                  type="checkbox"
                  checked={on}
                  disabled={fixed}
                  onChange={() => toggle(entry.handle)}
                  aria-label={
                    held ? `${entry.colour}, in your bag` : soldOut ? `${entry.colour}, sold out` : `Add ${entry.colour}, ${rupees(entry.piece.price)}`
                  }
                />
                <span className="bq-tile__photo" style={{ backgroundColor: entry.tint }}>
                  {swatch && <img src={swatch} alt="" width={80} height={80} loading="lazy" decoding="async" />}
                  {!soldOut && (
                    <span className="bq-tile__tick" aria-hidden="true">
                      <Tick className="" />
                    </span>
                  )}
                </span>
                <span aria-hidden="true">
                  <span className="bq-tile__name">{entry.colour}</span>
                  {held && <span className="bq-tile__note">In your bag</span>}
                  {soldOut && !held && <span className="bq-tile__note">Sold out</span>}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="rn-bundle__sum" aria-live="polite">
        {count === 0 ? (
          <p className="nc-small">{open.length ? "Tick the colours you want." : "Every colour is in your bag."}</p>
        ) : bagHasPieces ? (
          /* With pieces in the bag the figure is the change to its total, and
             says so: on its own it read as a price for these pieces. */
          <p key={`${count}-${effect.adds}`} className="rn-bundle__total rn-tick-in" data-stack-total>
            {effect.adds > 0 ? (
              <>
                <span className="nc-small nc-small--ink">Adds</span>
                {total}
                <span className="nc-small nc-small--ink">to your total</span>
              </>
            ) : (
              <span className="nc-text nc-text--strong">{total}</span>
            )}
          </p>
        ) : (
          <p key={`${count}-${effect.adds}`} className="rn-bundle__total rn-tick-in" data-stack-total>
            <span className="nc-sr">{count === 1 ? "1 piece: " : `${count} pieces together: `}</span>
            {total}
            {effect.saves > 0 && (
              <del>
                <span className="nc-sr">was </span>
                {rupees(effect.sum)}
              </del>
            )}
          </p>
        )}
        {count > 0 && effect.saves > 0 && <p className="nc-small nc-gold">You save {rupees(effect.saves)}</p>}
        {nudge && (
          <p className="nc-small rn-bundle__nudge" data-stack-nudge>
            {nudge}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={add}
        disabled={adding || isLoading || count === 0}
        className={`${cleanButton({ fill: "ink", block: true })} mt-3`}
        data-stack-add
      >
        {adding ? (
          "Adding…"
        ) : count === 0 ? (
          "Add together"
        ) : (
          <>
            {count === 1 ? "Add 1 piece" : `Add ${count} pieces`}
            {/* The figure rides in the button only when it is a price for
                these pieces: with a bag behind it, it is a change in a total. */}
            {!bagHasPieces && effect.adds > 0 && <span className="rn-price-in">{rupees(effect.adds)}</span>}
          </>
        )}
      </button>
    </section>
  );
};

export default BaguetteStack;
