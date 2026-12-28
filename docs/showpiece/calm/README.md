# The calm shop: Shop All, every product page, offers and bag on white (28 Dec 2026, version 17)

The third trial. The owner turned down the tidied pages ("this is basic") and then the coloured trial in `../colour` ("this getting too gaudy"), and left the choice to us: "U decide but make it 10/10". This one stands between them. **A trial only. Nothing of this is in the live code, and nothing goes there without a new yes.** The owner's copy, open to anyone with the link since the owner shared it (so nothing private may be on it): https://claude.ai/artifact/3otRADKyQyYdLdm1oFGmR8

## What it is

- **White, and the stones bring the only colour.** The jewel's own close-up photograph fills the first screen edge to edge. Under it, small: the seven real stones, the name, the price, one line (what it is coated with and what it measures), one button, one line with cash on delivery and the offer. All of it fits Instagram's small browser (360 x 640) and even 320 x 568.
- **One effect.** A thumb drawn along the bracelet turns its stones to the next colour one by one; let go, and the rest follow, and the page is that colour's page. The name, the price and the lifted small stone change as soon as more than half of the stones have turned. Drawn back, nothing changes. After the first stroke the hint gives way to a quiet link, "Shown larger. See its real size". Once, by itself, the next colour comes in from the right, rests and goes out again, so that a visitor knows. There is one border between the two colours and it always lies in a gap between two stones, never across one. A piece of one colour has two pictures side by side instead, "Close up" and "Real size": it comes in large and shrinks under the thumb to its true size on a ruler.
- **She wears it**, one photograph from close by, right under the button, so that its upper edge shows at the foot of the first screen with the piece in sight; under it one line about the piece and the shop's own tip on how to wear it. Then the piece in the middle of a ruler at about its real size, with its facts in a few words pinned to the part they are about. Her ear photographs show five pairs larger than they are; the ruler says so. The measure on the first screen is a way there (for bracelets of a fixed length, to the wrist check).
- **Wear it with.** One photograph of her in three pieces. "Change the earrings" and "Change the necklace" open one row of pictures each; a tap puts the piece on her. Under them three lines that can be ticked, each at its own price. **Two are ticked to begin with**, this piece and the less dear of the others; the third is offered with what it adds ("The necklace too, ₹720 more: extra 20% off all three"). One total, one button.
- **"Will it stay gold?"** is answered in the open, in the shop's own words (3 years on the plating, made to resist tarnish), under a close-up of the real gold (for the bracelets their clasp, the largest piece of plain metal on them), not inside a fold. On the six gold-toned bracelets a whole sentence of a real review follows, never a part of one.
- **The folds** (details with care, delivery with the pincode, returns), each with its answer already under its name. Then **the pink gift box**, full width with one line under it; six real reviews without names; six more pieces, two on a line, each beside one of about its own height.
- **One crossed-out price for a family of colours, or none.** In Shopify four of the seven bracelets have one and three do not, so it came and went under the thumb. `evenWas` in `sums.ts` shows it only when every colour has it.
- **The bag:** when it arrives, right under the title; **then, always in sight and also in an empty bag, the two rewards side by side** (the owner's wish, 26 Dec 2026): "Extra 20% off any 3" with three short lines that fill piece by piece, and "Free chain from ₹4,000" with one line that fills with the total. Both numbers stay in the titles until the reward is earned; then a small tick, and "Taken off all three", "In your bag". Under each stands where the bag is ("2 pieces so far", "₹2,068 so far"). **It never says "₹… to go"**: a further piece also lowers the total by its 10% or 20%, so that sum would not hold. The number of pieces, the rate and the amount come from `promo.ts` and `giftOffer.ts` (`most` in `sums.ts`), never from the component. Below that small photographs, each piece at its own price with its size, and where the size matters "No exchange for a wrong size" right there; the wrist size leads to the wrist check. Then the one next step there is, with three or four pieces that would do it, each with an outlined Add. At the foot one line for the saving, the total for cash on delivery and the one for paying online, the shop's rating and the ways to pay right above Checkout. After a pincode the last line says whether cash on delivery reaches it. A bag that has earned the chain with two pieces still offers the third for the 20%; only when both are earned there is nothing more.
- **Rings** also say what else can be had: US 5 and US 7 are pre-orders, delivered in 45 days (`also` in the data).
- **Air:** 96px between any two parts of the page, on every page (`kit/gaps.cjs`).

## What the live page did better, and now stands here too (versions 11 to 13)

The owner asked: is the live page the higher one? Rated blind, side by side, it was (7.5 against 7). Its strengths came over in the calm style:

- **The order of the page now:** first screen with "Buy now" and "Add to bag", the offer in four steps with this piece's own prices, four promises, the pincode, the wrist line, a way to a person, she wears it, reviews with customers' photographs, "As featured in", the piece on a ruler, "Wear it with", the reels, "Will it stay gold?", the folds (Details, Looking after it, Delivery and returns), more pieces. Nothing is promised twice: where the line under the price names the three years, the four promises say "Skin-safe" instead. The bar with price and both buttons is there whenever no main button is in sight.
- **Reels:** six of the shop's films, each with its pieces and today's prices under it, silent until a tap, one plays at a time. Three have parts cut out in which old offers and prices were spoken or written. The live page still shows the uncut ones.
- **Reviews** without names (the link is public), customers' photographs only without faces.
- **"Wear it with" for every piece that can be bought:** 176 of 178 pages show her in three pieces, two show the pieces lying (there is no photograph of them on her).
- Plain words beside the wrist check: "A wrong size cannot be exchanged." That is the shop's policy, not a choice of the page.

**Pieces on her:** in versions 11 to 14 bracelets stood as large as in the live photographs and earrings a little larger than life. **Version 15 went back to the real measurements** (see "True sizes on her"). **Her arm is cut out of another photograph**, and every reviewer saw it. What joined it to the picture (`kit/on-her/sheets.py`): the colour of the edge is taken from further inside the skin, the edge is as soft as the lens makes it, a warm light shade lies under it instead of a dark halo, the tone of the arm follows the neck, nails and metal keep their own light. The pictures of her stand on a warm white wall; hair against pure white looks cut out.

## Version 17 (28 Dec 2026)

Asked for by the owner: the red of a bracelet in the try-on was wrong; find the others of that kind. And a bag that is built in blocks.

- **Every other colour on her now comes from the shop's own worn photograph of that colour** wherever there is one, not from the first colour turned by tone. Turning by tone made stones flat and changed the metal. Put right: Bougainvillea Vine (Fuchsia, Violet; whole at both ends), Aquarelle (three colours), Baguette Tennis Bracelet and Necklace, Baguette Huggies, Baguette Eternity Band, North Star Gold, Marquise Choker Silver, Fish Drop White, Granule Dome Silver. The large "on her" picture is the real photograph of the colour for 17 colours.
- **First colours too:** all 222 were laid beside their product photograph (`true.py`). Clear stones and silver earrings had taken on the warm light of the photograph they were cut from; 59 were cleared (`clear.py`; gold, pearls' own warmth and coloured stones stay). Verdant Drop was turned towards the blue-green of its studio photograph. Verdant Cushion Studs are sold rhodium coated, one worn photograph shows them gold: the silver one is used everywhere (`verdant.py`).
- **Partners fit** (`goes.ts`): the same stone colour first, then clear or plain, the clashing ones last; silver with silver, gold with gold.
- **The bag in blocks:** each piece a framed box, the photograph flush left, quantity and Remove as a strip of cells beneath it; rewards and total on a light grey; "add one more" as framed cards with Add as their last cell.
- **Needs a real photograph from the owner:** Clover Garland Bracelet in Sky Blue (its photograph shows pink stones; the page says so), and studio photographs of the Tubogas and Granule Dome rings in silver.
- **After a run of `chain.sh`:** `verdant.py`, then `clear.py` again. `clear.py` starts from files it has kept (`*-warm.webp`); if the earring files are made anew, take those away first.
- **Checks:** 64 steps from the shop to checkout at 390 and 320, 12 with a mouse at 1440, 3,260 pictures without a neighbour showing, 11,369 looks at 390 and 320 without a cut or a missing partner, all 222 pages at 1440. `keys.cjs` and `quick.cjs` in `kit/` are written for an older page and stop at once: they were not used. Not rated again.

## Version 16 (27 Dec 2026, night)

A second note allowed by the owner: try-on for all 222 pieces, every size judged one by one, easy to find one's way, go on until it is finished. For the trial only.

- **Try-on on every page**, also of what is sold out or only ordered (the piece itself then never gets into the bag, the sum is that of the others). Two pieces without a photograph on her (Triad ring, Soleil pendant) are composed from the shop's own product photographs at their stated millimetres (`kit/v16/triad.py`, `soleil.py`), three bracelets from the photograph of their sister in another colour.
- **The colour she chose is the colour she wears.** Where the shop has no photograph of that colour on her, its own photograph in the other colour is recoloured inside the outline of the piece (`vcut.py`, `vmask.py`, `vcolour.py`, `vpack.py`; `app/src/worn.json`). Five pictures on white are made the same way. **This is the one exception to "no photograph is recoloured", and the owner is told so.**
- **Every size again, one by one** (`resize.py`, `bow.py`, `rings.py`, `rings2.py`, `link.py`, `narrow.py`, `pend.py`, `clover.py`, `silkcuff.py`; `studs.py` for the five sets). Measured along the piece's own axis; a slanted band measured straight across looks a fifth too wide, and that is how reviewers go wrong. A wrist is taken as 5.6 cm.
- **A set is worn as a set:** a necklace that brings its own earrings shows her in them, and only the bracelet or ring is left to choose (`kitOf` in `Wear.tsx`). No picture shows two of her hands.
- **Every bracelet whole in the picture** (`middle.py`: framed by its own middle and reach).
- **Finding one's way:** the menu lists the kinds under each heading (Hoops, Studs, Drops …); a page's way back carries the name of the list one came from ("Adjustable rings, silver", "Results for …") and leads to the same spot; at the end of a narrowed list "See all 22 adjustable rings"; the heading of the shop follows what is chosen; on a computer the parts of a product page are named on the first screen and what a search finds is shown in large pictures; the live shop's help pages in the foot and the menu.
- **Sizes in words:** ring sizes with the Indian number beside the US one (the shop's own "US 6 (Indian 12)", inner circumference in millimetres less forty), millimetres on asking; "Larger wrist?" under every tight bracelet; a wrong size rule beside every check. The Prism Rivière is 18 cm long and cannot fit a wrist of 19: only its length is said (`prism.py`, after `chain.sh`).
- **Photographs in the chosen colour come first**, those of its other colours after them, the gift box last.
- **After the ninth and tenth rating:** ten bracelets measured again and set right, arm outlines tidied (`tidyarm.py`), hands that the photograph itself cuts marked as such instead of rounded (`hide.py`); the slip whole on the crescent pendant (`crescent.py`); the green Baguette Tennis Bracelet on her as green as its own photograph.
- **A larger wrist is helped, not turned away:** the same colour in the next size first, then the adjustable and the flexible ones, each with its range (`othersOf` in `Trial.tsx`; `wider.cjs` checks all 34 that offer one). "A wrong size cannot be exchanged" stands beside the buttons, on phones lower than 740px among the promises.
- **On a computer** every card also says its size, the details stand open under their own heading, a sold-out piece carries a framed tag.
- **A photograph never shows its neighbour.** Many photographs lie one under the other in a longer file (`file#top,tall,high`); a box taller than the photograph's own shape lets the next one in. Found on the large photographs of the wide Shop All, in the search and on two cards; now they keep their shape and are cut at the sides. `bleed.cjs` and `bleedall.cjs` look at every picture on every page.
- **Checks:** `kit/v16/near.cjs` every try-on from close by, `apart.cjs` sold-out and pre-order pages, `inthat.cjs` every other colour, `nav.cjs` and `ways.cjs` the ways through the shop, `over.cjs` words that leave the page, `rate.cjs` with `round.py` the pictures for a blind rating.

## Version 15 (27 Dec 2026, evening)

- **First photographs whole:** halo drops with their drop, solitaire rings with their band, choker and layered bracelet as whole pieces, the zigzag ring without a grey stub. The Baguette Tennis Necklace has no photograph of the complete necklace in the shop; it shows the longest true piece there is.
- **Delivery date by the button** ("Free delivery, with you 30 Dec – 1 Jan", from the shop's own 3 to 5 working days), "Buy now" beside "Add to bag" on every page.
- **More photographs** (`kit/v15/extra.py`, 198 of the shop's own further ones), each looked at; those of earrings cropped nearer to the ear.
- **Shop All:** earrings as pairs, and small studs smaller than large bangles (`tiles.py`, `TRUE`: the stated length to the power .36, held between .7 and 1.06), a middle way between one even size and life size.
- **A wide layout from 900px:** Shop All three and four on a line, the product page with a photo wall and the buying column that stays in sight, bag and filter as panels at the side, the menu written out in the header. `useWide.ts`.
- **Checks:** `kit/v15/wideall.cjs` all 222 pages wide (1280 and 1440: nothing found), `buy.cjs` buying with a mouse, `firsts.py` all first photographs on one sheet. `flow.cjs` is a phone's walk and stops at the wide layout.

## The whole shop

- **Shop All with all 222 pieces**, two on a line, every photograph on the same white, in one light and at one even size within its kind (`kit/all/slips.py`, `tiles.py`; `corner.json` and `place.json` say where a piece stands). "The piece / On her" changes all photographs at once. Colours are real stones; a tap shows the piece in that colour. A photograph in a colour that is sold out says so.
- **Worded buttons under every piece:** "Add to bag", "Choose size", "Choose colour", "Pre-order", and once it is in there a tick and "In your bag", which opens the bag. After adding, a line at the foot says what one more piece brings and leads to the bag; the bag in the head is filled and counts.
- **Quick add** over the page for sizes and colours. Ring sizes say their inner millimetres and "a wrong size cannot be exchanged" there and on the page itself.
- **Filter and search** speak the shop's own words (`kit/all/words.py`), never its tags.
- **A page for each of the 222**, all by the same rules: necklaces on a line of lengths, bracelets with their wrist, rings with their sizes, sold out and pre-order said openly. Where the data does not know something the page leaves it out.
- **The bag:** the two rewards come first and move up with the pieces; adding a suggestion brings them back into sight. "₹1,888 after 10% off" says that the free chain counts what is left after the offer. Checkout stays at the foot with both sums, online first. Fastrr's own 5% for paying online comes on top of the offer.

**Version 14** took from round 6 what a page can do: her photograph beside the turning stones is as large as the free white allows and follows the height of the phone; the three pieces of the set have their pictures; the offer steps have air; "Skin-safe" says plainly whether water is fine for this very piece ("Daily wear and water" or "Every day, kept dry", from the shop's own care text). `kit/v13/tabhit.cjs` photographs the strip where the words under a picture stand and searches it for colour, on every page: it found one necklace that ran through its own words on every phone, and the hair of a neighbouring picture that shows when a sheet is drawn very small (hence the `clip-path` in `calm.css`). The marks have stood still between 7 and 8 for four rounds. What the reviewers name first every time cannot be made on a page: real photographs of the sets worn, reviews and customers' photographs of the very piece, what the three years give, and a way out when the size is wrong.
- **Photographs:** where a photograph had a dark, creased or torn ground it was cleaned around the piece, never inside its outline (`mend.py`, `again.py`, `wipes.py`: run once, not again). Blue shadows on violet and pink stones came from whitening and were set right (`violet.py`). No photograph is recoloured into another colour (until version 16, see there). **What was out of focus came back** (version 13, `kit/v13/whole2.py`): cutting the pieces out had cost some of them the blurred part, so that a solitaire ring stood without its band and a bracelet without its clasp, or left a grey smear there; what is plainly gold in the shop's photograph and hangs together with the piece belongs to it again, and pixels that were right are kept. Shadows are a neutral grey (`tiles.py`).

## True sizes on her

The owner saw it at once: "sizes are wrong on the tryin thing". Two reasons. In the shop's photographs her arm is nearer to the camera than her neck, and several pieces were photographed larger than they are sold.

The first correction made the mistake the other way round: where a piece was too large, the whole arm was made smaller until the piece had its size, and her hand came out a third too small. A reviewer who measured hands against faces found it. The rule since then: **her hand and arm keep their natural size beside her face, and the piece is made smaller on them.** Every piece she can wear is at the size the shop states, measured in millimetres on the finished picture (`kit/truesize.py`, 6% allowed, a little more where the wire or the angle blurs the edge): the seven baguettes 56 mm across with a 5 mm band, Carré 54 mm, Kiss Knot 59 mm and 5 mm thick, Molten 9.8 of 10 mm wide, the three turns of the Triple Coil about 12 mm side by side (they stood 19 mm apart), the butterfly 24 mm, the chevron 9.6 of 9.5 mm, the earrings exact. The necklaces are within about a millimetre and a half.

How: out of the shop's own photograph, nothing is drawn. Stones, ribs and plates are laid again smaller, as many more as fit, each from the place on the band where it stands, so the light stays right (`kit/set/true.py`, `plates.py`, with `band.py`); the coil's outer turns come up to the middle one (`coil.py`); a ring's front is made smaller on her finger, its band still goes round (`ring.py`); pearls, clovers, crescent, Duo links and the 2 mm snake chain about their own middle (`strand.py`). The skin beside a piece closes up; where an old end lay it is filled evenly from beside it (`onto.py`, which also refuses a photo whose changed part ends in a visible edge). `seams.py` and `specks.py` look for straight edges and stray dots in all of them. Her face and body are not changed anywhere. All earrings are seen from the same distance, and none is cut off by the edge of the picture (`kit/seats.test.ts`, 8,064 looks).

**Since then the owner asked for earrings as large as in the live photographs** ("ear rings some are small, check ref images on live"). The shop photographs them larger than the stated millimetres, and that is how shoppers know them. `kit/data.py` holds both factors, `LIVE` per piece and `FACE` for her; the ruler on the page still shows the true size.

**Version 15: real measurements again.** A later note allowed by the owner: "Try-on sizes: use real measurements … Don't enlarge bracelets to match the live photos." It is the newest word, so it holds. Every piece on her is at the shop's stated millimetres; her arm with the bracelet on it is a little nearer to the camera than her neck (about 1.17), as an arm raised beside a face is. `kit/v15/size/`: `truearm.py` (baguettes, Kiss Knot, Carré and others), `petite.py`, `coil.py`, `ears.py write` (after `on-her/sheets.py`). Arms were cut again where their edge was torn (`edges.py`, `rough.py`), the elbow stump and the orange rims are gone. Never run the plain packing script on the pieces of `truearm.py` and `coil.py`: it undoes them.

**The live shop still shows the larger ones**, in the shop's own worn photographs: Kiss Knot 1.6 times, Pearl Crescent's pearl 1.7, Duo Link 1.5 to 1.7, Pearl Legacy's pearls 1.5, the clovers 1.2 to 1.4, the snake chain 1.4, Molten about 1.6 too wide for her wrist, the Triple Coil's turns 19 mm apart instead of 12, Carré 1.1 to 1.2, the butterfly about 1.15. The ear close-ups show earrings 1.1 to 1.8 times larger; the trial says so beside them. The corrected pictures in `p/` could replace them. That needs its own yes.

## What was learned from the two that were turned down

- Too plain is a page where nothing can be remembered. Too gaudy is a page where the letters and the effects are larger than the jewel. Here the jewel is the largest thing on every screen and nothing is ever written across it.
- One gesture that says something true about the piece (it comes in seven colours) is worth more than five that only move.
- The lettering of the brand (Velista) has a 5 that reads as a 3. Numbers are always set in Jost.

## How it was rated

Four rounds, each by two critics who had not seen the page before (one shops, one is an art director), from pictures only. They were told nothing of the earlier scores.

| Round | Shopper | Art director |
| --- | --- | --- |
| 1 | 7.6 | 7.0 |
| 2 | 8.0 | 7.7 |
| 3 | 7.9 | 7.8 |
| 4 | 8.0 | 7.7 |

**Against the live page, blind** (from 27 Dec 2026; two reviewers a round, one for design, one for selling, the same two products on both pages, the letters changed every time, names of reviewers covered on the live one):

| Round | Design: trial, live | Selling: trial, live |
| --- | --- | --- |
| 1 | 7, 7.5 | 7, 7.5 |
| 2 | 7.5, 6.5 | 8, 7 |
| 3 | 7.5, 6 | 8, 6 |
| 4 | 8, 6.5 | 7.5, 6.5 |
| 5 | 7.5, 6 | 8, 6.5 |
| 6 | 7, 5.5 | 7.5, 5.5 |

**The whole shop, blind** (from round 7; one reviewer with the pictures of a phone, one with those of a computer, a complete errand from the first page to the bag; finding one's way has its own mark):

| Round | On | Finding one's way | Shop All | Product page | Try-on | Bag | Whole |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | phone | 8 | 7.5 | 8 | 7.5 | 8 | 7 |
| 7 | computer | 8 | 8 | 7.5 | 7 | 7.5 | 7 |
| 8 | phone | 8.5 | 8 | 8 | 7 | 8.5 | 7.5 |
| 8 | computer | 8 | 7.5 | 7.5 | 6.5 | 7.5 | 7.5 |
| 9 | phone | 8.5 | 7.5 | 7.5 | 7.5 | 8 | 7.5 |
| 9 | computer | 8 | 7.5 | 7.5 | 8 | 7 | 7.5 |
| 10 | phone | 8.5 | 7.5 | 8 | 7.5 | 8 | 7.5 |
| 10 | computer | 8.5 | 8 | 7.5 | 7.5 | 8 | 7.5 |

What round 10 found was put right afterwards and has not been rated again. The marks have stood still for four rounds: 10 out of 10 was not reached.

Both kinds of reviewer say that the page alone ends at about 8.5. The rest needs the shop: more reviews of the very piece, real photographs of the sets on her, one exchange of a wrong size, what the 3 years on the gold give the customer.

Rounds 6 to 8 rated the whole shop, one critic each, from pictures only: Shop All 7, 7.5, 7.5; product page 6 to 6.5, 7, 7; bag 7 to 8, 7 to 7.5, 8; the whole way to checkout 7, 7.5 in the last two. The tenth version does what the last critic asked for (rewards that make room, sums that explain themselves, millimetres on the page, free delivery in the head of the shop, no two identical pictures) and came before the comparison above.

Round 5 (26 Dec 2026) had one critic for the page and the bag, page 8, bag 7, and one reviewer for the sizes only, who measured twelve looks. Everything the first one found is done except two things only the owner can answer; what the second one found is the correction above.

Between "too plain" (1) and "too gaudy" (10), where 5 is right, round 4 gave 4.5 and 4.4. The first screen got 8.5 and 8.3, the gesture 8.5, "Wear it with" 8.6. What held it back: the lower half was a tidy but ordinary shop, and the promise about the gold does not say what the customer gets if it fades. **What changed after round 5 (the bag's two rewards in words and numbers, even air, the other ring sizes, the way of paying by pincode, hands and pieces at their size) has not been rated.** What is left cannot be solved in code: the facts about the metal and the assurance, and one photo shoot with the same woman in the same light with every piece at its true size.

## What is here

- `calm/` the components as they would stand under `src/components/calm/` (React, TypeScript, one plain style sheet; nothing the shop does not have). `Jewel.tsx` is the gesture, `Slides.tsx` the two pictures of a piece of one colour (`Ruler` is the true size), `Stones.tsx` the row of stones, `Wear.tsx` and `dress.ts` her in three pieces, `Story.tsx` the lower page, `Fit.tsx` and `fits.ts` the wrist check with a ₹500 note, `Photos.tsx` the photographs, `Bag.tsx` the bag, `sums.ts` every sum, always through the shop's own `promo.ts`, `giftOffer.ts` and `prepaid.ts`.
- `app/` the made-up shop around them: a local bag, no connection to the shop, no reporting.
- `kit/` the scripts that made the data and the pictures and that check the page. After a change of data: `calm/data.py`, `calm/words.py`, `calm/arms.py`, one after the other, then the build.
- `p/` the pictures. All are the shop's own photographs, cropped or cut out. **Her slip is mustard in the shop's photographs and ivory here** (its light and folds are the photograph's own); the grey smudges around eight close-ups are cleaned to white; four baguettes have their stray purple stones at the blurred end corrected; the seven close-ups share one shadow, a picture of its own beneath them, so that no line shows where two colours meet (`kit/shade.py`); the small navy ring is toned to the navy of its own close-up; the green hoops are shown as the pair they are, cut from the shop's own still without the cardamom pod beside them; the blurred far side of the Molten bangle is left out; the close-up of the Carré bracelet is turned by 13 degrees so that it leaves the screen at the sides; one badly cut reflection inside the dome earring is mended (`kit/metal.py`). Nothing is generated.

## Before it can go into the real shop

1. Points 1, 2, 4, 6, 7, 8 and 11 of the list in `../colour/README.md` hold here too (choices of size and metal, sold-out state, adding three pieces in one request, prerender at phone width, pieces without a cut-out, saved codes, old browsers).
2. The teaching wave plays once per visit to a page; in the shop it should play once per shopper.
3. A real layout for computers. The trial shows the phone's page in the middle.
4. From the owner: which metal is under the gold, what the customer gets if the plating fades within 3 years, whether the Prism and Deco hoops are sold as a pair, the inner size of the Molten bangle, one true crossed-out price for all seven bracelets.

## Checks (`kit/`)

`audit.cjs` reads every word and every button on all 20 pages, in the wrist check, the photographs and the bag (size, contrast, touch areas, sideways scroll, missing pictures). `keys.cjs` keyboard, Back, motion switched off. `touch.cjs` the gesture step by step. `over.cjs` the bag, the wrist check, the photographs, the menu. `set.cjs` the set in every state. `folds.cjs` the folds and four pincodes. `sums.test.ts` 60,000 bags against the offer rules. `seats.test.ts` whether every set sits on her at eight widths (8,064). `load.cjs` what a slow line on a slow phone shows and when. `frame3.cjs` the packed page in a locked-down frame. `truesize.py` the pieces on her against the stated sizes. `breadth.py` how broad her arm is under each piece, `flat.py` and `flat2.py` a band laid out flat with a ruler, `ends.py` the arms close by on a plain ground, `looks.cjs` her in the set of any page, `necks.py` the necklaces under a grid of centimetres. `gaps.cjs` the air between the parts. `bagall.cjs` the bag in nine states with everything it says. `fit.cjs` the wrist check from the bag and back. `bag2.cjs` the bag from empty to four pieces with its two rewards. `slides.cjs` the two pictures with a thumb and with keys, and the piece measured against its ruler. `teach.cjs` the hint the page plays by itself. `shift.cjs` what moves while the page loads (nothing may). `line.cjs` whether the small line of all 20 first screens stays one line at four widths. `quick.cjs` a quick walk through everything after a change. `room.cjs` the air between a jewel and the lines under it at four sizes. `more.cjs` the lines of the lower page and the bag. `turn.cjs` what the page says while the stones turn: name, price, stone and address always agree, also after quick strokes one upon the other and when she buys on the way. `bag.cjs` the bag from one piece to the free chain. `after.cjs` the link after the first stroke, where it leads, and that a stroke which starts on it still turns the stones. `lower.cjs`, `rest.cjs` the lower half, the full-screen photographs and the delivery fold in pictures. `first.cjs`, `real.cjs`, `wide.cjs`, `screens.cjs`, `strips.cjs`, `grid.cjs`, `ears.cjs` take the pictures the ratings were made from.

`kit/all/`: `flow.cjs` walks from Shop All to checkout and back in 64 steps at any phone size, `all.cjs` opens every page and lists missing pictures and texts that run over, `sweep.cjs` every card, `g6.cjs`, `q1.cjs`, `q3.cjs` filter, sizes and search, `frame4.cjs` the packed shop in a locked frame.

`kit/v12/`: `new.cjs` 23 steps through what came with version 11, `frame5.cjs` the packed shop with its films in a locked frame, `onher.cjs` every "Wear it with", `large.cjs` some of them large. **Most scripts take the port from `AT`; the older ones have 4820 written in.** Two checks once passed on an old build for that reason. Look at the address before believing a check.

## The rest of the live shop

Since 28 Dec 2026 the live shop has: the tidy filter in Shop All, the bag in blocks, and the repairs of home, Returns, gifting, journal, policies, contact and landing pages (one heading face, readable texts instead of long capitals, no title under the header, no text below 12px, three of the four moving strips stand still, the ring shown is the ring the button opens, Returns speaks of jewellery first).

**The owner has since said that only the bag was meant to go live.** Whether home, Returns and the older pages stay is their decision and still open. A version with only the bag and the filter is ready on a local branch.

## The link

One version of an artifact holds at most 512 files, and files of earlier versions stay in it. The link is full. `kit/v12/names.py <build> <list of the live files> <plan>` therefore keeps the name of every picture that is already there unchanged, gives new pictures the names of ones no page uses any more, puts the smallest ones inside the page, and `pack4.cjs` packs by that plan. **Films:** the link allows no sound or film files under new names, so each of the six reels travels as text inside a script and becomes a film when it is near the screen. The pictures of all 222 pieces stay on the link and are not in this folder.
