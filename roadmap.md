# Roadmap
- [x] Check Chain Drop Dome Ring through the shopper-facing connection without chat Shopify access: preview and published shop load current ₹1,199 pricing and Shopify photos; Gold US 6–8 buyable, US 5 and all Silver sizes sold out. Stock/images refresh on stale page or tab entry and every five minutes while open.
- [x] Protect exact-product Back restoration from clamped scroll offsets and delayed expanded-grid rendering; phone/tablet/desktop PDP Back and browser Back, Show More and filtered-list checks pass with 58 focused tests.
- [ ] Confirm the owner's Pearl Bloom earrings listing and add it to the pearl-favourites reel; Torsade Huggies removed. Christmas reel now tags Prism Rivière instead of Baguette Tennis Bracelet.
- [x] Buy-more offer is two steps only since 25 Nov 2026, the owner's ask ("Remove buy 4 offer", then "Buy 3 keep 20% not 15.... so only buy 2 and 3 remain! 10 and 20% offer shown as extra discount on current discount"): Buy 2 = extra 10% (BUY2) and Buy 3 = extra 20% (BUY3, "3 or more", so four pieces take 20% too); Buy 4 and its 30% are gone. One code change for the rates, `src/lib/promo.ts`; the bag's offer strip, totals and suggestion, the product page's offer panel and bundle, the header strip ("BUY 2 GET EXTRA 10% OFF · BUY 3 GET EXTRA 20% OFF") and the home line ("Up to extra 20% off when you buy more") all read it from there, and each states the offer as "extra". Do not put Buy 4 back, move a rate, or drop the word "extra" unprompted.
- [x] Shopify, AFTER the two-step offer is published (never before, so the live bag never promises more than checkout gives): switch BUY4 off ("BUY4 — extra 30% off 4 or more items", active at 30% when read on 25 Nov 2026). Done 11 Dec 2026 at the owner's word; it reads EXPIRED. BUY2 (10%), BUY3 (20%) and NAIRA10 (10%) already match the site and stay as they are.
- [x] Renewed product page and bag, approved by the owner from a preview on 25 Nov 2026: proof above the name, ticked benefits, Buy now and Add to bag with the price inside, reassurance and pay marks under the buttons, the buy-more offer as a panel that fills with the bag, a tick-and-add bundle, the MRP saving kept in the bag and a one-tap suggestion there. Reviewed by a designer, a copy editor and a conversion specialist; 1,214 checks pass, the full pre-render builds, and the first paint is level with the page it replaces at about 30% less data.
- [x] Remove PDP gift-box sentence and keep feature/offer rows on one line with quiet separators; verified at 320/360/393px and 27 passing checks. Narrow feature rows scroll without shrinking text.
- [x] Simplify PDP stickers into plain feature text, remove sales/offer panels and leave one quiet offer note; verified phone/desktop, real add-to-bag and 58 checks.
- [x] Soften PDP font weights and refine the bag offer track; verified a real add-to-bag on phone/tablet, normal-weight title and 59 passing checks.
- [x] Show individual discounted bag prices as quantity offers change; verified totals, two-/three-piece transitions and removal back to original prices.

- [x] Audit price-filter boundaries and variant prices against Shopify; correct mismatches and verify browsing/back flow.
- [x] Audit collection membership and homepage/navigation sections; fix concrete mismatches and check jewellery-only scope.

- [x] Run the top strip on product pages too: the sale, shipping and small-run lines all move there, not just on the rest of the site


- [x] Re-apply the menu change the repository overwrite removed: one Customised Apparel entry in the desktop and phone menus

- [x] Re-apply the product-page fix the repository overwrite removed: the buy-bar check waits a frame and skips no-change writes, so the size guide cannot blank the page

- [x] Add a shared US 5–9 centimetre chart and measuring instructions to all ring PDP Details and size guides; verify ring and non-ring pages

- [x] Add production-only shopper timing and broken-link reporting
- [x] Add an admin-only performance dashboard and verify permissions and reporting

- [x] Make the bag's background the site's own page ground instead of white, keeping its edges and offer track readable

- [x] Check ad landings and bag speed; reduce closed-bag loading and prevent checkout after a failed product add

- [x] Remove bag promo entry and restore Buy Now on PDP and sticky purchase bars; verify the purchase flow

- [x] Update all jewellery PDP coating wording and add product-specific zircone feature blocks

- [x] Smooth the bag gift-box reveal, add tap-to-open wording and a Back control, and verify lightweight loading

- [x] Repair signed-in reel access, Golden Hour filters, reel touch handling, and member order recording

- [x] Shoppable reels: floating mini-reel on product pages, full-screen swipe gallery, product tags with Add to cart, admin upload at /admin/reels
- [x] Keep the reel feature light on PDP (lazy-loaded viewer, no fetch/video until scrolled, compressed media) and smooth on desktop
- [x] Remove product counts from jewellery scrolling tabs
- [x] Shorten jewellery PDP by consolidating repeated product, trust, delivery, and recommendation sections
- [x] Pin Prism Rivière bracelet and Woven Gold Hoops at the top of /jewellery
- [x] Mobile CRO first release: responsive PDP gallery, calm overlays, simplified cart, recoverable checkout handoff
- [x] Match the compact Shopify-style mobile PDP: square image slides, overlay dots, quantity beside Add to Cart, full-width Shop Now
- [x] Shorten the review section with a featured review, rating stars, expandable review wall, photo submission, and live updates
- [x] Simplify jewellery PDP footer and page length: compact Naira/contact/policies footer, one recommendation row, no duplicate help or recently viewed section
- [x] Prevent packaging or gift-box photos from becoming product covers when a listing has only two images
- [x] Add a continuous press wordmark line below PDP reviews for Times of India, Maharashtra Times, Lokmat, Times Now, and Fashionista
- [x] Redesign PDP recommendations as a five-piece editorial showcase with one featured piece and four supporting picks
- [x] Replace mobile PDP recommendations and floating reel with an embedded swipeable Shop the Reel section and three products per reel
- [x] Reintroduce mobile-only You May Also Like as a compact five-piece asymmetric broken-grid edit below the reels
- [x] Restore the PDP-only FOMO notice for 2.3 seconds and simplify the mobile cart
- [x] Restore the floating mobile reel preview and open the existing two-reel shopping grid in a bottom drawer
- [x] Remove Molten Bloom Hoops from the pinned favourites and repair reel playback for Instagram on iOS
- [x] Make the floating reel tab respond reliably to touch in Instagram and iPhone browsers
- [x] Repair the mobile bag for two and three items with a compact offer, scrollable products, and stable checkout summary
- [x] Refine the mobile checkout CTA with contrast-safe gold, deliberate top spacing, tactile feedback, and adjacent trust copy
- [x] Remove category-card product counts and adopt a deep green Secure Checkout treatment
- [x] Route general shopping and bag continuation to the main jewellery collection, never the Festive Edit
- [x] Match the cart checkout action to the black reference treatment with payment marks and Shiprocket attribution
- [x] Refresh Golden Hour with available bestsellers, led by the multicolour bracelet and Woven Gold Hoops
- [x] Add compact anti-tarnish, skin-safe, and 18K gold-tone assurances to every jewellery product page
- [x] Fit all three jewellery assurances within mobile PDP width and add a truthful sales-momentum cue
- [x] Restore the full mobile Shop the Reel section below the PDP press strip and remove its floating popup
- [x] Recover from a page whose code never arrives: one-shot stale-build reload and a branded panel instead of a blank screen

- Bag states the offer as words, "Buy 2 · extra 10% off" and "Buy 3 · extra 20% off", over one line. Since 28 Nov 2026 a small, quiet line above it reads "Black Friday sale is live! Get your offer prices today."
- Header strip leads with the offer, "BUY 2 GET EXTRA 10% OFF · BUY 3 GET EXTRA 20% OFF" (rates read from promo.ts), then "BLACK FRIDAY SALE IS LIVE! GET YOUR OFFER PRICES TODAY.", "FREE INSURED SHIPPING", "MADE IN LIMITED BATCHES".
- Bag Black Friday line stays small, muted and centred on top of the track, wrapping gracefully without cluttering the bag.
- [x] Buy 4 = 30% off (BUY4 in Shopify, BUY3's twin): the ladder in promo.ts, the bag's three-rung track, the announcement strip, the home line ("Up to 30% off when you buy more" on a phone, every rung wider), and the product page's offer box redesigned in three columns; the bag still hands Fastrr one code, BUY4 from four pieces.
- [x] Buy 2 (10%) removed, the owner's ask of 7 Nov 2026 ("we need only buy 3 20% off and buy 4 30% off"): the ladder is two rungs, Buy 3 = 20% (BUY3) and Buy 4 = 30% (BUY4), in the bag, its track and labels, the product page's offer box (two columns, `RUNG_GRID_COLS`), the announcement strip and the home line. One or two pieces take no rung and hand Fastrr no code; the bag says "A third piece takes 20% off your bag" where the saving would be. A typed BUY2 is worth nothing and never reaches Fastrr. NAIRA10 (10%) and FRIENDSANDFAMILY (20%, jewellery only) still apply as typed. Tests brought up to date in the follow-up commit.
- [x] ~~Switch BUY2 off in Shopify~~ Not wanted any more: Buy 2 (10%) is a live step again since 9 Nov 2026, so BUY2 must STAY ON in Shopify (it was active at 10% when read on 25 Nov 2026).
- [x] Jewellery-only site: apparel removed from menu, footer, search and home/about wording; only the made-to-measure custom outfits section (/customize) remains; /shop/indo-western now opens /customize.
- [x] State "Easy 7-day exchange & returns" in the bag, one quiet line under the checkout button linking to the policy; verified on phone and tablet.

- [x] Add soft popularity-based bestseller badges to Shop All and menu category cards; cap mixed sold-out cards at one per 20 and put the rest last. Verified live cards on phone/tablet/desktop and 19 browsing tests.

- [x] Declutter bag summary and remove offer-price reminder; add free-chain milestone to bag, header and PDP. Verified real three-piece additions at phone/tablet widths and focused pricing tests.
- [x] Automatic Toggle Link Chain on Fastrr orders (11 Dec 2026): one free chain when the pieces come to ₹4,000+ after BUY2/BUY3 (the owner moved the line from ₹5,000), shipping and the gift left out. The hand-off adds the ₹0 "Toggle Link Chain — Free Gift" listing (variant 51190855237794, in no sales channel, 20 chains moved to it) as one more product, so BUY2/BUY3 stay the one coupon; the bag shows it as a free line. Never the normal paid chain, never a second coupon. See CLAUDE.md, "The free Toggle Link Chain".
- [x] Review, compress and publish all four uploaded reels with accurate product tags; 14 MB total, lightweight covers, no upfront PDP video requests, correct MP4/range responses, and all four phone gallery playback and shoppable-row checks passed.
- [ ] Free chain, live check: after Publish, one Fastrr checkout of ₹4,000+ (stop before paying) shows a ₹0 Toggle Link Chain line and an unchanged payable total; then watch the gift listing's stock and refill it from the paid listing before it reaches zero.
