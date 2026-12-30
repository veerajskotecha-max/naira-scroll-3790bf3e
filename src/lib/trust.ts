/*
  The shop's own trust figures, as the owner gave them: a 4.5 star rating
  (16 Nov 2026) and more than 10,000 clients, those of the outfit studio and
  the exhibitions among them (29 Dec 2026, asked back whether it is a real
  count: "Yes, it's real"). Until then it said 5,000.

  The bag says the clients TRUSTED the shop, not that they rated it: 10,000 is
  how many people have bought, 4.5 is the owner's rating, and "rated 4.5 by
  10,000+" would claim 10,000 ratings. Change the figures here and nowhere else;
  trust.test.ts pins both literals so a change is a decision, not an accident.
*/
export const SHOP_RATING = 4.5;
export const CLIENTS_SERVED = 10000;

/** "10,000+" — Indian grouping, as every price on the site. */
export const clientsLabel = `${CLIENTS_SERVED.toLocaleString("en-IN")}+`;

/** What may come back: a faulty piece and a wrong size, within 7 days (the owner, 29 Dec 2026). The rules stand on /exchange-return-policy. */
export const RETURNS = "Easy 7 day exchange and returns";

/** What the shop offers then, in the same words wherever they are listed (the owner, 30 Dec 2026: "Refund is also there"). */
export const RETURN_OFFERS = "a repair, a replacement, store credit or a refund";
