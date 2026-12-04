# The ₹150 "COD fee": what it was and what was changed (29 Nov 2026)

The owner's message of 29 Nov 2026: "Make cod free in Shopify. 150 fee is being
charged on cod too pls check and remail current clients with waived off fee for
today orders too!"

No customer's name, email, phone or address is recorded here: orders are named
by number only.

## What it was

Not a COD fee. It was Shopify's own **"Standard" shipping rate**: ₹150 on any
order under ₹3,000, free at ₹3,000 or more, in the Domestic zone of the
"General profile". It hit COD and prepaid orders alike.

The site promises free insured shipping (`src/lib/serviceability.ts`,
`SHIPPING_CHARGE = 0`), and the normal checkout (Fastrr / Shiprocket) books
shipping at ₹0. The ₹150 appeared only when checkout fell back from Fastrr to
Shopify's own checkout: from 22 Nov until about 08:26 UTC on 29 Nov every order
came through Shopify's checkout (sales channel "Lovable"), so every order under
₹3,000 in that week was charged ₹150. From #1420 on, orders came through Fastrr
again.

## What was changed in Shopify (with the owner's go-ahead)

- Shipping: Domestic zone of "General profile"
  (`gid://shopify/DeliveryProfile/96495829154`). The "Standard" ₹150 method
  could not be edited ("uses new configurations"), so a new method
  **"Free insured shipping" ₹0** was created
  (`gid://shopify/DeliveryMethodDefinition/969877127330`) and the old
  "Standard" ₹150 was deleted. "Express" ₹650 and the International ₹1,000
  rate were left as they were.
- To undo: recreate "Standard" at ₹150 with a free rate from ₹3,000.
- Six open COD orders had the ₹150 shipping line removed and a ₹0 "Free
  insured shipping" line added (order edit, `orderEditCommit` with
  `notifyCustomer: true`), so Shopify emailed each customer the new total:

  | Order | Before | After |
  |---|---|---|
  | #1411 | ₹2,827.60 | ₹2,677.60 |
  | #1413 | ₹1,249 | ₹1,099 |
  | #1415 | ₹1,149 | ₹999 |
  | #1417 | ₹1,199 | ₹1,049 |
  | #1418 | ₹2,549 | ₹2,399 |
  | #1419 | ₹1,149 | ₹999 |

  Five of these were already marked fulfilled when the edit was saved (this
  was not rechecked before saving: a mistake). The courier's COD amount in
  Shiprocket may still carry the old figure; the owner was asked to check it.

## Checked again on 4 Dec 2026 (read only)

- The Domestic zone still has "Free insured shipping" ₹0 and "Express" ₹650.
- All 47 orders placed since 12:00 UTC on 29 Nov (#1425 to #1471) were
  charged ₹0 shipping; all but one draft order came through Fastrr.
- The six edited orders hold their new totals.

## Left for the owner (not done from a session)

- **#1414 and #1416** were paid online with the ₹150 in them and have no
  refund (both fulfilled). Refunds move money and the Shopify tool blocks
  them: the owner refunds ₹150 each in Shopify admin if wanted.
- **#1388** (₹1,749, COD, placed 22 Nov) is still unfulfilled with ₹150
  shipping in it, 12 days on. **#1391** (₹1,549) has shipped with the ₹150.
- The COD orders shipped before 29 Nov still carry ₹150 in the courier's
  collectible: #1389, #1392, #1393, #1395, #1397, #1398, #1399, #1401–#1406,
  #1409, #1410. Paid orders with ₹150: #1387, #1390, #1400, #1407.
- Why checkout fell back from Fastrr to Shopify for a week is not known from
  here (the site code did not change). Worth asking Shiprocket if it happens
  again; with the free rate in place it no longer costs the shopper ₹150.
