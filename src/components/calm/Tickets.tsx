import { useRef, useState } from "react";
import { CHAIN_GIFT } from "@/lib/giftOffer";
import { PREPAID_RATE } from "@/lib/prepaid";
import { offerTickets } from "@/lib/theOffer";
import { calm } from "./film";
import { percent, rupees } from "./sums";

/*
  The offers as a row of tickets (the owner, 30 Dec 2026, after a picture of
  another shop's), each with what it makes of this very piece: what two like it
  come to, what four do, and the chain that is free with a larger order. The
  black end of the next one looks in at the side, so it is seen that there are
  more. Nothing on them is to be tapped or typed: the bag does it by itself.
*/
const Tickets = ({ price }: { /** Of the piece this page is about. */ price: number }) => {
  const row = useRef<HTMLUListElement>(null);
  /* Where the row stands, for the two arrows of a computer: at its beginning, or at its end. */
  const [at, setAt] = useState<"first" | "last" | undefined>("first");
  if (!(price > 0)) return null;
  const go = (by: 1 | -1) => row.current?.scrollBy({ left: by * (row.current.firstElementChild as HTMLElement).offsetWidth, behavior: calm() ? ("instant" as ScrollBehavior) : "smooth" });
  const tickets = [
    ...offerTickets(price).map(({ name, pieces, pay, saves, say }) => ({ name, saves: `Save up to ${rupees(saves)}`, head: `${pieces} pieces for`, sum: rupees(pay), say })),
    { name: "Free chain", saves: `Worth ${rupees(CHAIN_GIFT.worth)}`, head: "Free Toggle Link Chain", sum: "", say: `It comes by itself with orders of ${rupees(CHAIN_GIFT.minimum)} or more.` },
  ];
  return (
    <section className="ca-tickets" aria-label="Offers" data-tickets>
      <div className="ca-tickets__top">
        <h2>Offers</h2>
        <small>Applied in your bag, no code needed</small>
        {([-1, 1] as const).map((by) => (
          <button key={by} type="button" onClick={() => go(by)} disabled={at === (by < 0 ? "first" : "last")} aria-label={by < 0 ? "The offers before" : "More offers"}>
            <svg viewBox="0 0 8 14" width="6" height="11" aria-hidden="true">
              <path d={by < 0 ? "M7 1 1 7l6 6" : "M1 1l6 6-6 6"} />
            </svg>
          </button>
        ))}
      </div>
      <ul ref={row} tabIndex={0} aria-label="Swipe for more" onScroll={({ currentTarget: r }) => setAt(r.scrollLeft < 8 ? "first" : r.scrollLeft > r.scrollWidth - r.clientWidth - 8 ? "last" : undefined)}>
        {tickets.map(({ name, saves, head, sum, say }) => (
          <li key={name} className="ca-ticket">
            <b className="ca-ticket__name">{name}</b>
            <div>
              <small>{saves}</small>
              <h3>
                {head}
                {sum && (
                  <>
                    {" "}
                    <b>{sum}</b>
                  </>
                )}
              </h3>
              <p>{say}</p>
              <p className="ca-ticket__also">+ {percent(PREPAID_RATE)} off prepaid orders</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Tickets;
