# Two advert landing pages (4 Dec 2026)

- `/baguette-bracelet`: the Baguette Bracelet in its seven colours (seven Shopify listings, ₹1,299 each).
- `/bold-nocturne-set`: the Bold Nocturne drops, bracelet and chain, with a switch for the bestsellers and all pieces.

Built on branch `baguette-landing` (from main `1b287443`), saved here as
`landing-pages.bundle` (`git fetch landing-pages.bundle baguette-landing`).
On `main` since 4 Dec 2026 (`59eb4672`, a fast-forward from `1b287443`), at the
owner's word ("Make it live"). Live once Lovable's Publish is pressed; before
Publish both addresses still served the homepage's file.

Owner preview: https://claude.ai/artifact/CFYRc7hrCYLnERFYPconqt

Checked: tsc clean; vitest 1,294 of 1,295 (the old useReels failure only);
`npm run build` pre-rendered 268 of 268 routes; both pages walked on the built
site at 320, 360, 390, 820 and 1440 wide (`walk-baguette.cjs`,
`walk-nocturne.cjs`: every Storefront mutation refused, reporting aborted, no
Add, Buy or checkout pressed); both pre-built pages show name, price and
photos with scripts off.

No double orders or stock problems: neither page creates anything in Shopify;
every add is an existing variant through the shared bag (`CartContext`), so
stock comes off each listing once, at checkout. Details in the project's
CLAUDE.md, "The two advert landing pages".

Advert links (once live):
- https://nairaflore.com/baguette-bracelet (and `?colour=navy`, `violet`, `silver`, `pink`, `clear`, `rouge`, `noir`)
- https://nairaflore.com/bold-nocturne-set (and `?view=bestsellers`)
