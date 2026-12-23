# Product pages, bag and offers, tidied (23 Dec 2026)

The owner's words: "Tidy product pages , cart, offers, not home page". **Waiting for a yes. Not in the live code.**

- `tidy.patch` is the whole change, one commit on top of `725806e` (`main` on this day). It applies cleanly there.
- The before-and-after page the owner has: https://claude.ai/artifact/DdEYKXaXUrtKgrpXq7Mpje (private). `page.html` is its source; the pictures are made by `kit/pairs.cjs` and `kit/topub.py`.
- Once there is a yes: apply the patch on `main`, run the checks, push, then Publish in Lovable.

## What changes

- **Product page.** The photo starts under the header with a small way back on its corner. All the offers stand in one block under the buttons: Buy 2 and Buy 3 on one line with this piece's price at each, the free chain, the 5% for paying online. Choices, facts and buttons stand in even rows.
- **Bag.** One sentence says what the bag has earned. The free chain has one row that is always there. The pieces that go with the bag are full rows, each with what it adds to the total. The total is said once, with the saving beside it.
- **Strip after an Add.** The bag's words and marks.
- `/square-bracelet`: one sentence. It said the 5% for paying online does not add to Buy 2 and Buy 3; real orders show that it does.

Nearly all of it is one sheet, `src/components/look/tidy.css`, and two small parts, `ShowFacts.tsx` and `ShowGift.tsx`. Only the live look answers to it; `?look=now` is as it was.

## What was checked, on the finished build (766 pages, the same number as live)

- Element by element against the live code: home (390 and 1440; only its own timed line differs), `/baguette-bracelet` (390 and 1440), `/gifting`, `/contact` and the former look are the same. `/square-bracelet` differs by its one sentence.
- Every bag tried comes to the live total. What is reported to Meta and Clarity is the same over eight steps. Run that comparison with nothing else going: on a busy computer two steps can look different when they are not.
- Tests 1,630 of 1,631: the one that fails (`useReels`, signed addresses) failed before. Types and lint pass.
- Nothing moves while a page loads (0.0004), first paint as live, no page errors, no sideways scroll at 360 or 390, every stop on the keyboard is seen and the bag gives the focus back.

## Left as it is

- The rating and the ways to pay stay right above Checkout, so the 5% is not said in the bag.
- On a 360 by 672 screen the pinned buttons still cut one line of ticks, on rings without a one-line description.

## The kit

The scripts go through `../kit/sp.cjs` (made-up cart, nothing sent); they look for it at `../study/sp.cjs`, where it stood in the session that made them. `dom.cjs <port> <port> <w> <h> <path>…` compares two builds. `bag.cjs`, `dock.cjs`, `fold.cjs`, `edges.cjs`, `audit.cjs` and `focus.cjs` look at one. Restart `distserve.cjs` after replacing the folder it serves: it keeps files in memory.
