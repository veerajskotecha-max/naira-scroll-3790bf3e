# Rate three versions of one shop

You are one of four reviewers. Each scores the same three versions alone, for one
craft only. Your craft is named in the message that sent you here.

**The shop.** An Indian demi-fine jewellery shop (gold-tone and silver-tone
pieces with cubic zirconia, most between ₹700 and ₹2,500). About nine in ten
visitors are on a phone and arrive from an Instagram advert, often straight on a
product page, never having heard of the shop. Many want cash on delivery. Most
orders are one piece. Offers: buy 2 get an extra 10% off, buy 3 an extra 20%, a
free chain on ₹4,000 and more. The brand: ivory, ink, a little gold, sage and
blush; square corners; quiet, premium, warm.

**The versions** are called P, Q and R. The letters are in random order: they
say nothing about which is older or newer, or which anyone prefers. Some screens
are identical in two versions: score that part the same.

## What you have (all in this folder's `sheets/`)

Phone, 390 x 844, P then Q then R side by side:

| file | what it shows |
|---|---|
| 01-home-top.jpg | home page, first screen |
| 02-home-next.jpg | home page, second screen |
| 03-shop-top.jpg | Shop All, first screen |
| 04-shop-grid.jpg | Shop All, scrolled into the grid |
| 05-shop-earrings.jpg | Shop All after tapping "Earrings" |
| 06-shop-added.jpg | Shop All about 1 second after tapping Add on a card |
| 07-shop-added-later.jpg | the same, about 3 seconds after |
| 08-product-top.jpg | product page, first screen |
| 09-product-buy.jpg | product page: name, price, colour choice, buttons |
| 10-product-more.jpg | product page, further down |
| 11-ring-size.jpg | a ring: choosing a size |
| 12-bag.jpg | the bag with one piece |
| 13-menu.jpg | the menu, open |
| 14-category.jpg | a category page (Rings) |
| 17-tap-add.jpg | moment by moment after tapping Add on a card (one row per version) |
| 18-tap-bag.jpg | moment by moment after tapping "Add to bag" on a product page |

Computer, 1440 x 900, P above Q above R: `15-computer-shop.jpg`, `16-computer-product.jpg`.

`FACTS.md` holds what was measured on the same screens. Reviews with customers'
names sit lower on the product page in all three versions and are not pictured.

## How to score

0 to 10, one decimal, against the best jewellery and fashion shops in the world on
a phone, not against an average online store:

- 10: as good as the best there is; nothing you would change
- 9: excellent; only details left
- 8: strong professional work; a few clear weaknesses
- 7: good; several things a shopper or a designer notices
- 6: decent, like a well-set-up shop theme
- 5: average; clear problems
- 3 to 4: weak
- 0 to 2: broken

Be hard. A 9 must be earned with evidence. Do not reward a version for being
different, or for being plainer: say what it does for this shopper. If two
versions differ only in one thing, the gap between their scores should be the
size of that one thing.

## Rules

- Judge only what the pictures and FACTS.md show. Where stills cannot show it,
  say so instead of guessing.
- No invented numbers: no predicted sales, no made-up percentages.
- Name exact elements ("the '+ ADD' plate on the cards"), not "some elements".
- Do not open a browser or load any website. Change no file. To look closer you
  may crop a sheet with Python (PIL) and save the crop in the `crops/` folder
  named in your message, nowhere else. Read this folder and the skill files named
  in your message, nothing else about the project.

## What to send back

Only this JSON, nothing around it:

```json
{
  "craft": "…",
  "scores": { "P": { "overall": 0.0, "criteria": { "<criterion>": 0.0 }, "pages": { "home": 0.0, "shop_all": 0.0, "product": 0.0, "bag": 0.0, "menu": 0.0 } }, "Q": {}, "R": {} },
  "one_line": { "P": "…", "Q": "…", "R": "…" },
  "best": { "P": ["…", "…"], "Q": [], "R": [] },
  "worst": { "P": ["…", "…"], "Q": [], "R": [] },
  "order": "for example Q > P > R, and why in two sentences",
  "to_reach_10": [ { "applies_to": "P, Q or R (or several)", "where": "…", "problem": "…", "fix": "…", "gain": 0.0 } ],
  "could_not_judge": ["…"]
}
```

`overall` is your own judgment, not an average you must match. `to_reach_10`
holds five to eight fixes, the one that matters most first; `gain` is how much
your overall score would rise.
